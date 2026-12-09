import apiClient from "./client";
import type { CampusEvent } from "../types/campus-event";

export interface EventQueryParams {
  search?: string;
  category?: string;
}

export async function getEvents(params?: EventQueryParams): Promise<CampusEvent[]> {
  const res = await apiClient.get("/events", { params });
  return Array.isArray(res.data) ? res.data : res.data.events || res.data.data || [];
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await apiClient.get("/events/upcoming");
  return Array.isArray(res.data) ? res.data : res.data.events || res.data.data || [];
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await apiClient.get(`/events/${id}`);
  return res.data.event || res.data.data || res.data;
}

export async function createEvent(payload: Omit<CampusEvent, "_id" | "owner">): Promise<CampusEvent> {
  const res = await apiClient.post("/events", payload);
  return res.data.event || res.data.data || res.data;
}

export async function updateEvent(id: string, payload: Partial<Omit<CampusEvent, "_id" | "owner">>): Promise<CampusEvent> {
  const res = await apiClient.patch(`/events/${id}`, payload);
  return res.data.event || res.data.data || res.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}