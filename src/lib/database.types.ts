export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      concert_songs: {
        Row: {
          concert_id: string;
          created_at: string;
          id: string;
          song_title: string;
          user_id: string;
        };
        Insert: {
          concert_id: string;
          created_at?: string;
          id?: string;
          song_title: string;
          user_id: string;
        };
        Update: {
          concert_id?: string;
          created_at?: string;
          id?: string;
          song_title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "concert_songs_concert_id_fkey";
            columns: ["concert_id"];
            isOneToOne: false;
            referencedRelation: "concerts";
            referencedColumns: ["id"];
          },
        ];
      };
      concert_threads: {
        Row: {
          artist: string;
          city: string;
          concert_date: string;
          concert_name: string;
          created_at: string;
          created_by: string;
          id: string;
          is_upcoming: boolean;
          state: string;
          venue: string;
        };
        Insert: {
          artist: string;
          city: string;
          concert_date: string;
          concert_name: string;
          created_at?: string;
          created_by: string;
          id?: string;
          is_upcoming?: boolean;
          state: string;
          venue: string;
        };
        Update: {
          artist?: string;
          city?: string;
          concert_date?: string;
          concert_name?: string;
          created_at?: string;
          created_by?: string;
          id?: string;
          is_upcoming?: boolean;
          state?: string;
          venue?: string;
        };
        Relationships: [];
      };
      concerts: {
        Row: {
          artist: string;
          city: string;
          concert_date: string;
          concert_name: string;
          created_at: string;
          distance_from_home: number;
          food_drink_cost: number;
          fun_rating: number;
          highlight_song: string | null;
          hours_at_event: number;
          id: string;
          lodging_cost: number;
          merchandise_cost: number;
          notes: string | null;
          other_cost: number;
          parking_cost: number;
          state: string;
          thread_id: string | null;
          ticket_cost: number;
          ticket_fees: number;
          travel_cost: number;
          user_id: string;
          venue: string;
        };
        Insert: {
          artist: string;
          city: string;
          concert_date: string;
          concert_name: string;
          created_at?: string;
          distance_from_home?: number;
          food_drink_cost?: number;
          fun_rating: number;
          highlight_song?: string | null;
          hours_at_event?: number;
          id?: string;
          lodging_cost?: number;
          merchandise_cost?: number;
          notes?: string | null;
          other_cost?: number;
          parking_cost?: number;
          state: string;
          thread_id?: string | null;
          ticket_cost?: number;
          ticket_fees?: number;
          travel_cost?: number;
          user_id: string;
          venue: string;
        };
        Update: {
          artist?: string;
          city?: string;
          concert_date?: string;
          concert_name?: string;
          created_at?: string;
          distance_from_home?: number;
          food_drink_cost?: number;
          fun_rating?: number;
          highlight_song?: string | null;
          hours_at_event?: number;
          id?: string;
          lodging_cost?: number;
          merchandise_cost?: number;
          notes?: string | null;
          other_cost?: number;
          parking_cost?: number;
          state?: string;
          thread_id?: string | null;
          ticket_cost?: number;
          ticket_fees?: number;
          travel_cost?: number;
          user_id?: string;
          venue?: string;
        };
        Relationships: [
          {
            foreignKeyName: "concerts_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "concert_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      library_favorites: {
        Row: {
          artist_name: string | null;
          created_at: string;
          id: string;
          item_type: Database["public"]["Enums"]["library_item_type"];
          name: string;
          notes: string | null;
          source_concert_id: string | null;
          user_id: string;
        };
        Insert: {
          artist_name?: string | null;
          created_at?: string;
          id?: string;
          item_type: Database["public"]["Enums"]["library_item_type"];
          name: string;
          notes?: string | null;
          source_concert_id?: string | null;
          user_id: string;
        };
        Update: {
          artist_name?: string | null;
          created_at?: string;
          id?: string;
          item_type?: Database["public"]["Enums"]["library_item_type"];
          name?: string;
          notes?: string | null;
          source_concert_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "library_favorites_source_concert_id_fkey";
            columns: ["source_concert_id"];
            isOneToOne: false;
            referencedRelation: "concerts";
            referencedColumns: ["id"];
          },
        ];
      };
      thread_attendees: {
        Row: {
          created_at: string;
          id: string;
          status: string;
          thread_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          status: string;
          thread_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          status?: string;
          thread_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "thread_attendees_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "concert_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      thread_messages: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          thread_id: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          thread_id: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          thread_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "thread_messages_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "concert_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      upcoming_watchlist: {
        Row: {
          artist: string;
          city: string;
          created_at: string;
          event_date: string;
          id: string;
          remind_days_before: number;
          reminded_at: string | null;
          state: string;
          user_id: string;
          venue: string;
        };
        Insert: {
          artist: string;
          city: string;
          created_at?: string;
          event_date: string;
          id?: string;
          remind_days_before?: number;
          reminded_at?: string | null;
          state: string;
          user_id: string;
          venue: string;
        };
        Update: {
          artist?: string;
          city?: string;
          created_at?: string;
          event_date?: string;
          id?: string;
          remind_days_before?: number;
          reminded_at?: string | null;
          state?: string;
          user_id?: string;
          venue?: string;
        };
        Relationships: [];
      };
      user_notifications: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          read_at: string | null;
          thread_id: string | null;
          title: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          thread_id?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          thread_id?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_notifications_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "concert_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      user_profiles: {
        Row: {
          created_at: string;
          display_name: string | null;
          home_city: string | null;
          home_state: string | null;
          notify_local_events: boolean;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          display_name?: string | null;
          home_city?: string | null;
          home_state?: string | null;
          notify_local_events?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          display_name?: string | null;
          home_city?: string | null;
          home_state?: string | null;
          notify_local_events?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      library_item_type: "artist" | "song";
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Concert = Database["public"]["Tables"]["concerts"]["Row"];
export type ConcertInsert = Database["public"]["Tables"]["concerts"]["Insert"];
export type ConcertThread = Database["public"]["Tables"]["concert_threads"]["Row"];
export type ConcertThreadInsert =
  Database["public"]["Tables"]["concert_threads"]["Insert"];
export type LibraryFavorite =
  Database["public"]["Tables"]["library_favorites"]["Row"];
export type UserProfile = Database["public"]["Tables"]["user_profiles"]["Row"];
export type UserNotification =
  Database["public"]["Tables"]["user_notifications"]["Row"];
export type ThreadMessage = Database["public"]["Tables"]["thread_messages"]["Row"];
export type ThreadAttendee =
  Database["public"]["Tables"]["thread_attendees"]["Row"];

/** Alias used in routes (/events/[id]) — maps to shared concert_threads rows */
export type Event = ConcertThread;

export type AttendeeStatus = "going" | "interested" | "attended";
