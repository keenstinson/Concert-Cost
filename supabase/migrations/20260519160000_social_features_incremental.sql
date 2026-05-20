-- Extend concert_threads (canonical shared events / boards)
ALTER TABLE public.concert_threads
  ADD COLUMN IF NOT EXISTS concert_name text,
  ADD COLUMN IF NOT EXISTS is_upcoming boolean NOT NULL DEFAULT false;

UPDATE public.concert_threads
SET concert_name = artist
WHERE concert_name IS NULL;

ALTER TABLE public.concert_threads
  ALTER COLUMN concert_name SET NOT NULL;

CREATE INDEX IF NOT EXISTS concert_threads_city_state_idx
  ON public.concert_threads (lower(city), lower(state));

CREATE INDEX IF NOT EXISTS concert_threads_upcoming_idx
  ON public.concert_threads (is_upcoming, concert_date);

ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS notify_local_events boolean NOT NULL DEFAULT true;

ALTER TABLE public.concerts
  ADD COLUMN IF NOT EXISTS thread_id uuid REFERENCES public.concert_threads (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS highlight_song text;

CREATE INDEX IF NOT EXISTS concerts_thread_id_idx ON public.concerts (thread_id);

CREATE TABLE IF NOT EXISTS public.thread_attendees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.concert_threads (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('going', 'interested', 'attended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (thread_id, user_id)
);

ALTER TABLE public.thread_attendees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view thread attendees" ON public.thread_attendees;
CREATE POLICY "Authenticated users can view thread attendees"
  ON public.thread_attendees FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can insert own thread attendance" ON public.thread_attendees;
CREATE POLICY "Users can insert own thread attendance"
  ON public.thread_attendees FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own thread attendance" ON public.thread_attendees;
CREATE POLICY "Users can update own thread attendance"
  ON public.thread_attendees FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own thread attendance" ON public.thread_attendees;
CREATE POLICY "Users can delete own thread attendance"
  ON public.thread_attendees FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.user_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  thread_id uuid REFERENCES public.concert_threads (id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_notifications_user_id_idx
  ON public.user_notifications (user_id, created_at DESC);

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notifications" ON public.user_notifications;
CREATE POLICY "Users can view own notifications"
  ON public.user_notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own notifications" ON public.user_notifications;
CREATE POLICY "Users can update own notifications"
  ON public.user_notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.notify_users_of_local_thread()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_upcoming THEN
    INSERT INTO public.user_notifications (user_id, thread_id, title, body)
    SELECT
      up.user_id,
      NEW.id,
      'New show near you',
      NEW.artist || ' at ' || NEW.venue || ' (' || to_char(NEW.concert_date, 'Mon DD, YYYY') || ')'
    FROM public.user_profiles up
    WHERE up.notify_local_events = true
      AND up.home_city IS NOT NULL
      AND up.home_state IS NOT NULL
      AND lower(trim(up.home_city)) = lower(trim(NEW.city))
      AND lower(trim(up.home_state)) = lower(trim(NEW.state))
      AND up.user_id IS DISTINCT FROM NEW.created_by;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_concert_threads_insert_notify ON public.concert_threads;
CREATE TRIGGER on_concert_threads_insert_notify
  AFTER INSERT ON public.concert_threads
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_users_of_local_thread();
