"use client";

import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";

type Award = { _id?: string; when: string; title: string; note: string; order?: number; _new?: boolean };

export default function AwardsPage() {
  const [awards, setAwards] = useState<Award[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => { load(); }, []);
  const load = async () => {
    try {
      const d = await (await fetch("/api/awards")).json();
      if (d.success) setAwards(d.data);
    } finally { setLoading(false); }
  };

  const setField = (i: number, k: keyof Award, v: string) =>
    setAwards((a) => a.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const addAward = () =>
    setAwards((a) => [...a, { when: "", title: "", note: "", order: a.length, _new: true }]);

  const save = async (i: number) => {
    const a = awards[i];
    if (!a.title.trim() || !a.when.trim()) {
      toast({ title: "Add a date and a title first", variant: "destructive" });
      return;
    }
    setSavingId(a._id || `new-${i}`);
    try {
      const body = JSON.stringify({ when: a.when, title: a.title, note: a.note, order: i });
      const res = a._id
        ? await fetch(`/api/awards/${a._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body })
        : await fetch(`/api/awards`, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      const d = await res.json();
      if (d.success) {
        setAwards((arr) => arr.map((x, j) => (j === i ? { ...d.data } : x)));
        toast({ title: "Saved" });
      } else throw new Error();
    } catch {
      toast({ title: "Could not save", variant: "destructive" });
    } finally { setSavingId(null); }
  };

  const remove = async (i: number) => {
    const a = awards[i];
    if (a._id && !confirm("Delete this award?")) return;
    if (a._id) await fetch(`/api/awards/${a._id}`, { method: "DELETE" });
    setAwards((arr) => arr.filter((_, j) => j !== i));
  };

  if (loading) return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mx-auto max-w-3xl py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Awards &amp; recognition</h1>
            <p className="mt-1 text-sm text-muted-foreground">Shown in the recognition band on the site.</p>
          </div>
          <Button onClick={addAward}><Plus className="mr-2 h-4 w-4" /> Add award</Button>
        </div>

        <div className="space-y-4">
          {awards.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No awards yet — add your first.</p>
          )}
          {awards.map((a, i) => (
            <div key={a._id || `new-${i}`} className="rounded-xl border border-border bg-card p-4">
              <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                <div className="space-y-2">
                  <Label htmlFor={`when-${i}`}>When</Label>
                  <Input id={`when-${i}`} value={a.when} onChange={(e) => setField(i, "when", e.target.value)} placeholder="2025" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`title-${i}`}>Title</Label>
                  <Input id={`title-${i}`} value={a.title} onChange={(e) => setField(i, "title", e.target.value)} placeholder="Custimoo Dev of the Quarter" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor={`note-${i}`}>Note</Label>
                <Textarea id={`note-${i}`} value={a.note} onChange={(e) => setField(i, "note", e.target.value)} rows={2} placeholder="What it was awarded for." />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <Button variant="ghost" size="sm" onClick={() => remove(i)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
                <Button size="sm" onClick={() => save(i)} disabled={savingId === (a._id || `new-${i}`)}>
                  {savingId === (a._id || `new-${i}`) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
