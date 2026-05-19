export type LibraryItemType = "artist" | "song";

export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  notes: string | null;
  created_at: string;
};

export type ConcertInsert = Omit<Concert, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type ConcertSong = {
  id: string;
  concert_id: string;
  user_id: string;
  song_title: string;
  created_at: string;
};

export type LibraryFavorite = {
  id: string;
  user_id: string;
  item_type: LibraryItemType;
  name: string;
  artist_name: string | null;
  source_concert_id: string | null;
  notes: string | null;
  created_at: string;
};

export type UserProfile = {
  user_id: string;
  home_city: string | null;
  home_state: string | null;
  display_name: string | null;
  created_at: string;
  updated_at: string;
};

export type UpcomingWatchlist = {
  id: string;
  user_id: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  event_date: string;
  remind_days_before: number;
  reminded_at: string | null;
  created_at: string;
};

export type ConcertThread = {
  id: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  created_by: string;
  created_at: string;
};

export type ThreadMessage = {
  id: string;
  thread_id: string;
  user_id: string;
  body: string;
  created_at: string;
};

export type ConcertWithSongs = Concert & { songs: ConcertSong[] };
