"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface BilanFormProps {
  draftId: string;
  onSave: (data: Record<string, unknown>) => void;
}

export function BilanForm({ draftId, onSave }: BilanFormProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSave({ name: name.trim() });
  };

  return (
    <form id={`bilan-form-${draftId}`} onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="bilan-name" className="text-slate-700">Nom du bilan</Label>
        <Input
          id="bilan-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex. Bilan 2026"
          className="rounded-xl shadow-sm focus-visible:ring-indigo-600/30"
        />
        <p className="text-xs text-slate-500">Ce nom identifiera le brouillon dans la liste des bilans.</p>
      </div>
      <Button type="submit" disabled={!name.trim()} className="rounded-xl">
        Enregistrer
      </Button>
    </form>
  );
}

export default BilanForm;
