"use client";

import { SkillForm } from "@/components/admin/forms/SkillForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";

interface SkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  skill?: any;
  onSubmit: (data: any) => Promise<void>;
}

export function SkillModal({
  isOpen,
  onClose,
  skill,
  onSubmit,
}: SkillModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      console.error("Error submitting skill:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="xray-admin sm:max-w-[600px] max-h-[90vh] overflow-y-auto" style={{ background: "#0B0D10", color: "#E6EEEC", border: "1px solid #1E2830" }}>
        <DialogHeader>
          <DialogTitle style={{ fontFamily: "var(--font-display), 'Bricolage Grotesque', sans-serif" }}>{skill ? "Edit skill" : "New skill"}</DialogTitle>
        </DialogHeader>
        <SkillForm initialData={skill} onSubmit={handleSubmit} />
      </DialogContent>
    </Dialog>
  );
}

