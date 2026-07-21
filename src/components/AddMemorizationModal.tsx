// src/components/AddMemorizationModal.tsx
"use client";

import * as React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import toast from "react-hot-toast";

interface DetailForm {
  surah: string;
  surahNumber: number;
  startVerse: number;
  endVerse: number;
  score?: number;
}

interface FormValues {
  studentId: number;
  teacherId: number;
  type: string;
  date: string;
  status: string;
  notes?: string;
  details: DetailForm[];
}

interface AddMemorizationModalProps {
  onAdded?: () => void; // callback after successful addition
}

export default function AddMemorizationModal({ onAdded }: AddMemorizationModalProps) {
  const [open, setOpen] = React.useState(false);
  const { register, control, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      details: [{ surah: "", surahNumber: 1, startVerse: 1, endVerse: 1, score: undefined }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "details" });

  const onSubmit = async (data: FormValues) => {
    try {
      const res = await fetch("/api/admin/memorizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Memorization added successfully");
        setOpen(false);
        reset();
        if (onAdded) onAdded();
      } else {
        toast.error(json.message || "Failed to add memorization");
      }
    } catch (e) {
      console.error(e);
      toast.error("Unexpected error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default">Tambah Setoran</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah Setoran Hafalan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Student ID" {...register("studentId", { valueAsNumber: true })} type="number" required />
            <Input label="Teacher ID" {...register("teacherId", { valueAsNumber: true })} type="number" required />
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Jenis Setoran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ZIYADAH">Ziyadah</SelectItem>
                    <SelectItem value="MURAJAAH">Murajaah</SelectItem>
                    <SelectItem value="QIRAAH">Qiraah</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <Input type="date" {...register("date")} required />
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="REJECTED">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            <Textarea label="Catatan" {...register("notes")} rows={2} />
          </div>
          <div className="pt-4">
            <h3 className="font-medium mb-2">Detail Surah</h3>
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-5 gap-2 mb-2 items-end">
                <Input placeholder="Surah" {...register(`details.${index}.surah` as const)} required />
                <Input type="number" placeholder="No." {...register(`details.${index}.surahNumber` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Awal" {...register(`details.${index}.startVerse` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Akhir" {...register(`details.${index}.endVerse` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Score" {...register(`details.${index}.score` as const, { valueAsNumber: true })} />
                <Button type="button" variant="ghost" onClick={() => remove(index)} className="col-span-5 text-sm text-red-600">Remove</Button>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={() => append({ surah: "", surahNumber: 1, startVerse: 1, endVerse: 1 })}>
              Add Detail
            </Button>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="default">Simpan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}


interface DetailForm {
  surah: string;
  surahNumber: number;
  startVerse: number;
  endVerse: number;
  score?: number;
}

interface FormValues {
  studentId: number;
  teacherId: number;
  type: string;
  date: string;
  status: string;
  notes?: string;
  details: DetailForm[];
}

export default function AddMemorizationModal() {
  const [open, setOpen] = React.useState(false);
  const { register, control, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      details: [{ surah: "", surahNumber: 1, startVerse: 1, endVerse: 1, score: undefined }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "details" });

  const onSubmit = async (data: FormValues) => {
    try {
      const res = await fetch("/api/admin/memorizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Memorization added successfully");
        setOpen(false);
        reset();
      } else {
        toast.error(json.message || "Failed to add memorization");
      }
    } catch (e) {
      console.error(e);
      toast.error("Unexpected error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary">Tambah Setoran</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Tambah Setoran Hafalan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Student ID" {...register("studentId", { valueAsNumber: true })} type="number" required />
            <Input label="Teacher ID" {...register("teacherId", { valueAsNumber: true })} type="number" required />
            <Select {...register("type")}> {/* simple text select */}
              <SelectTrigger>
                <SelectValue placeholder="Jenis Setoran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ZIYADAH">Ziyadah</SelectItem>
                <SelectItem value="MURAJAAH">Murajaah</SelectItem>
                <SelectItem value="QIRAAH">Qiraah</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" {...register("date")} required />
            <Select {...register("status")}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Textarea label="Catatan" {...register("notes")} rows={2} />
          </div>
          <div className="pt-4">
            <h3 className="font-medium mb-2">Detail Surah</h3>
            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-5 gap-2 mb-2 items-end">
                <Input placeholder="Surah" {...register(`details.${index}.surah` as const)} required />
                <Input type="number" placeholder="No." {...register(`details.${index}.surahNumber` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Awal" {...register(`details.${index}.startVerse` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Akhir" {...register(`details.${index}.endVerse` as const, { valueAsNumber: true })} required />
                <Input type="number" placeholder="Score" {...register(`details.${index}.score` as const, { valueAsNumber: true })} />
                <Button type="button" variant="ghost" onClick={() => remove(index)} className="col-span-5 text-sm text-red-600">Remove</Button>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={() => append({ surah: "", surahNumber: 1, startVerse: 1, endVerse: 1 })}>
              Add Detail
            </Button>
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary">Simpan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
