import React, { useState, useEffect } from "react";
import type { CampusEvent } from "../../types/campus-event";
import { apiDateToInput, inputDateToApi } from "../../utils/format-date";

interface EventFormProps {
  mode: "add" | "update";
  initialData?: CampusEvent;
  submitting?: boolean;
  apiError?: string | null;
  onSubmit: (formData: Omit<CampusEvent, "_id" | "owner">) => Promise<void> | void;
}

function EventForm({ mode, initialData, submitting = false, apiError, onSubmit }: EventFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    date: "",
    time: "",
    location: "",
    capacity: "50",
    description: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "update" && initialData) {
      setFormData({
        title: initialData.title,
        category: initialData.category,
        date: apiDateToInput(initialData.date),
        time: initialData.time,
        location: initialData.location,
        capacity: initialData.capacity ? String(initialData.capacity) : "50",
        description: initialData.description,
      });
    } else {
      setFormData({ title: "", category: "", date: "", time: "", location: "", capacity: "50", description: "" });
    }
    setErrors({});
  }, [mode, initialData]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const newErrors: Record<string, string> = {};
    if (formData.title.trim().length < 3) newErrors.title = "Etkinlik adı en az 3 karakter olmalı.";
    if (!formData.category) newErrors.category = "Lütfen bir kategori seçin.";
    if (!formData.date) newErrors.date = "Tarih alanı zorunludur.";
    if (!formData.time) newErrors.time = "Saat alanı zorunludur.";
    if (!formData.location.trim()) newErrors.location = "Yer bilgisi girilmelidir.";
    if (!formData.capacity || Number(formData.capacity) < 1) newErrors.capacity = "Kontenjan en az 1 olmalıdır.";

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      await onSubmit({
        title: formData.title.trim(),
        category: formData.category,
        date: inputDateToApi(formData.date),
        time: formData.time,
        location: formData.location.trim(),
        capacity: Number(formData.capacity),
        description: formData.description.trim(),
      });
    }
  }

  return (
    <section className="form">
      <h2>{mode === "add" ? "Etkinlik Ekle" : "Etkinlik Güncelle"}</h2>
      {apiError && (
        <div style={{ padding: "0.75rem 1rem", marginBottom: "1rem", border: "1px solid #b91c1c", backgroundColor: "#fef2f2", color: "#991b1b", borderRadius: "6px" }}>
          {apiError}
        </div>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="title">Etkinlik Adı *</label>
          <input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          {errors.title && <span className="hata-mesaji">{errors.title}</span>}
        </div>
        <div>
          <label htmlFor="category">Kategori *</label>
          <select id="category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
            <option value="">Seçiniz</option>
            <option value="Seminer">Seminer</option>
            <option value="Atölye">Atölye</option>
            <option value="Söyleşi">Söyleşi</option>
            <option value="Konferans">Konferans</option>
            <option value="Diğer">Diğer</option>
          </select>
          {errors.category && <span className="hata-mesaji">{errors.category}</span>}
        </div>
        <div>
          <label htmlFor="date">Tarih *</label>
          <input id="date" type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
          {errors.date && <span className="hata-mesaji">{errors.date}</span>}
        </div>
        <div>
          <label htmlFor="time">Saat *</label>
          <input id="time" type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} />
          {errors.time && <span className="hata-mesaji">{errors.time}</span>}
        </div>
        <div>
          <label htmlFor="location">Yer *</label>
          <input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
          {errors.location && <span className="hata-mesaji">{errors.location}</span>}
        </div>
        <div>
          <label htmlFor="capacity">Kontenjan *</label>
          <input id="capacity" type="number" min={1} value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} />
          {errors.capacity && <span className="hata-mesaji">{errors.capacity}</span>}
        </div>
        <div>
          <label htmlFor="description">Açıklama</label>
          <textarea id="description" rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        </div>
        <br />
        <button type="submit" disabled={submitting}>
          {submitting ? "Gönderiliyor..." : mode === "add" ? "Kaydet" : "Güncelle"}
        </button>
      </form>
    </section>
  );
}

export default EventForm;