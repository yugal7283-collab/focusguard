import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddBlocklistEntry,
  useBlockedEntries,
  useRemoveBlocklistEntry,
} from "@/hooks/useQueries";
import { Globe, Plus, ShieldBan, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const SUGGESTIONS = [
  { name: "YouTube", url: "youtube.com" },
  { name: "Instagram", url: "instagram.com" },
  { name: "Twitter / X", url: "x.com" },
  { name: "Reddit", url: "reddit.com" },
  { name: "TikTok", url: "tiktok.com" },
  { name: "Netflix", url: "netflix.com" },
];

const SKELETON_KEYS = ["a", "b", "c"];

export function Blocklist() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const { data: entries = [], isLoading } = useBlockedEntries();
  const addEntry = useAddBlocklistEntry();
  const removeEntry = useRemoveBlocklistEntry();

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addEntry.mutateAsync({ name: name.trim(), url: url.trim() });
    toast.success(`"${name}" added to blocklist`);
    setName("");
    setUrl("");
  };

  const handleSuggestion = async (s: { name: string; url: string }) => {
    const alreadyAdded = entries.some(
      (e) => e.name.toLowerCase() === s.name.toLowerCase(),
    );
    if (alreadyAdded) {
      toast.error("Already in blocklist");
      return;
    }
    await addEntry.mutateAsync(s);
    toast.success(`"${s.name}" added to blocklist`);
  };

  const handleRemove = async (id: bigint) => {
    await removeEntry.mutateAsync(id);
    toast.success("Removed from blocklist");
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldBan className="w-6 h-6 text-destructive" />
            Blocklist
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sites and apps to avoid during focus sessions
          </p>
        </div>
        <Badge variant="secondary">{entries.length} blocked</Badge>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border/50 rounded-xl p-6"
      >
        <h2 className="text-sm font-semibold mb-4">Add to Blocklist</h2>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 space-y-1">
            <Label
              htmlFor="block-name"
              className="text-xs text-muted-foreground"
            >
              App / Site Name
            </Label>
            <Input
              id="block-name"
              data-ocid="blocklist.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. YouTube"
              className="bg-muted/50 border-border/50"
            />
          </div>
          <div className="flex-1 space-y-1">
            <Label
              htmlFor="block-url"
              className="text-xs text-muted-foreground"
            >
              URL (optional)
            </Label>
            <Input
              id="block-url"
              data-ocid="blocklist.url.input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="e.g. youtube.com"
              className="bg-muted/50 border-border/50"
            />
          </div>
          <div className="flex items-end">
            <Button
              type="submit"
              data-ocid="blocklist.add_button"
              disabled={!name.trim() || addEntry.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
        </form>

        <div className="mt-4">
          <p className="text-xs text-muted-foreground mb-2">Quick add:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                type="button"
                key={s.name}
                data-ocid={`blocklist.${s.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.button`}
                onClick={() => handleSuggestion(s)}
                disabled={addEntry.isPending}
                className="text-xs px-3 py-1 rounded-full border border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/40 transition-all disabled:opacity-50"
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-2"
      >
        {isLoading ? (
          SKELETON_KEYS.map((k) => (
            <Skeleton
              key={k}
              className="h-14 rounded-xl"
              data-ocid="blocklist.loading_state"
            />
          ))
        ) : entries.length === 0 ? (
          <div
            data-ocid="blocklist.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <ShieldBan className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No sites blocked yet</p>
            <p className="text-xs mt-1 opacity-60">
              Add distracting sites above to stay focused
            </p>
          </div>
        ) : (
          entries.map((entry, i) => (
            <motion.div
              key={String(entry.id)}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              data-ocid={`blocklist.item.${i + 1}`}
              className="flex items-center gap-4 bg-card border border-border/40 rounded-xl px-5 py-3.5 group card-glow transition-all"
            >
              <div className="w-8 h-8 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center justify-center shrink-0">
                <Globe className="w-4 h-4 text-destructive" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{entry.name}</p>
                {entry.url && (
                  <p className="text-xs text-muted-foreground truncate">
                    {entry.url}
                  </p>
                )}
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-ocid={`blocklist.delete_button.${i + 1}`}
                    className="opacity-0 group-hover:opacity-100 w-8 h-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent data-ocid="blocklist.dialog">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove from blocklist?</AlertDialogTitle>
                    <AlertDialogDescription>
                      "{entry.name}" will be removed from your blocklist.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-ocid="blocklist.cancel_button">
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-ocid="blocklist.confirm_button"
                      onClick={() => handleRemove(entry.id)}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Remove
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </motion.div>
          ))
        )}
      </motion.div>
    </div>
  );
}
