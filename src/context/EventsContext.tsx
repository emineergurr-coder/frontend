import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { CampusEvent } from "../types/campus-event";
import {
  getEvents,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  type EventQueryParams,
} from "../api/event-service";
import { getErrorMessage } from "../api/client";

interface EventsContextValue {
  events: CampusEvent[];
  upcomingEvents: CampusEvent[];
  loading: boolean;
  error: string | null;
  fetchEvents: (params?: EventQueryParams) => Promise<void>;
  fetchUpcoming: () => Promise<void>;
  addEvent: (payload: Omit<CampusEvent, "_id" | "owner">) => Promise<CampusEvent>;
  editEvent: (id: string, payload: Partial<Omit<CampusEvent, "_id" | "owner">>) => Promise<CampusEvent>;
  removeEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | undefined>(undefined);

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async (params?: EventQueryParams) => {
    setLoading(true);
    setError(null);
    try {
      const cleanParams: EventQueryParams = {};
      if (params?.search?.trim()) cleanParams.search = params.search.trim();
      if (params?.category?.trim()) cleanParams.category = params.category.trim();
      const list = await getEvents(cleanParams);
      setEvents(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUpcoming = useCallback(async () => {
    try {
      const list = await getUpcomingEvents();
      setUpcomingEvents(list);
    } catch {
      // Ana sayfa genel listeyi yedek olarak gösterebilir
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchUpcoming();
  }, [fetchEvents, fetchUpcoming]);

  const addEvent = async (payload: Omit<CampusEvent, "_id" | "owner">) => {
    const created = await createEvent(payload);
    setEvents((prev) => [created, ...prev]);
    fetchUpcoming();
    return created;
  };

  const editEvent = async (id: string, payload: Partial<Omit<CampusEvent, "_id" | "owner">>) => {
    const updated = await updateEvent(id, payload);
    setEvents((prev) => prev.map((item) => (item._id === id ? updated : item)));
    fetchUpcoming();
    return updated;
  };

  const removeEvent = async (id: string) => {
    await deleteEvent(id);
    setEvents((prev) => prev.filter((item) => item._id !== id));
    fetchUpcoming();
  };

  return (
    <EventsContext.Provider
      value={{
        events,
        upcomingEvents,
        loading,
        error,
        fetchEvents,
        fetchUpcoming,
        addEvent,
        editEvent,
        removeEvent,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventsContext);
  if (!ctx) throw new Error("useEvents must be used within EventsProvider");
  return ctx;
}