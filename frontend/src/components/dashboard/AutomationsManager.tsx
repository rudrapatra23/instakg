
import React, { useState } from "react";
import { InstagramMediaPicker } from "./automations/InstagramMediaPicker";
import {
  Zap,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { AutomationRule } from "../../types";

interface AutomationsManagerProps {
  accountId: string;
  rules: AutomationRule[];
  onToggleRule: (id: string) => void;
  onAddRule: (
    rule: Omit<AutomationRule, "id" | "createdAt" | "stats">,
  ) => Promise<void>;
  onDeleteRule: (id: string) => void;
}

export const AutomationsManager: React.FC<AutomationsManagerProps> = ({
  accountId,
  rules,
  onToggleRule,
  onAddRule,
  onDeleteRule,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState("");
  const [keywords, setKeywords] = useState("");
  const [replyDm, setReplyDm] = useState("");
  const [publicReply, setPublicReply] = useState(
    "Sent to your DMs! Check requests 📥",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [autoLike, setAutoLike] = useState(true);
  const [scope, setScope] = useState<"all" | "specific">("all");

  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSaving || !name.trim() || !keywords.trim() || !replyDm.trim()) {
      return;
    }

    const parsedKeywords = [
      ...new Set(
        keywords
          .split(",")
          .map((keyword) => keyword.trim().toUpperCase())
          .filter(Boolean),
      ),
    ];

    if (parsedKeywords.length === 0) {
      setSaveError("Please enter at least one keyword.");
      return;
    }

    if (scope === "specific" && selectedMediaIds.length === 0) {
      setSaveError("Please select at least one Instagram post.");
      return;
    }

    setIsSaving(true);
    setSaveError("");

    try {
      await onAddRule({
        name: name.trim(),
        triggerKeywords: parsedKeywords,
        matchType: "contains",
        postScope: scope,
        selectedMediaIds: scope === "specific" ? selectedMediaIds : [],
        replyDmMessage: replyDm.trim(),
        publicCommentReply: publicReply.trim() || undefined,
        autoLikeComment: autoLike,
        active: true,
      });

      setName("");
      setKeywords("");
      setReplyDm("");
      setPublicReply("Sent to your DMs! Check requests 📥");
      setAutoLike(true);
      setScope("all");
      setSelectedMediaIds([]);
      setIsCreating(false);
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Failed to save automation.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[5px_5px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-black text-white text-[10px] font-black uppercase tracking-wider mb-2 border border-black">
            <Zap className="w-3 h-3 text-[#D0181E]" />
            Workflow Engine
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl uppercase tracking-tight text-black leading-none">
            COMMENT AUTOMATION FLOWS
          </h1>
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-600 mt-2">
            Configure keywords that instantly trigger direct messages and post
            replies.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-5 py-3 bg-[#D0181E] text-white font-editorial text-lg uppercase tracking-wider border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#b01318] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>New Flow</span>
        </button>
      </div>

      {/* Creation Modal / Inline Drawer */}
      {isCreating && (
        <div className="bg-white border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#D0181E] animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between pb-4 mb-6 border-b-2 border-black">
            <h2 className="font-editorial text-2xl uppercase tracking-tight text-[#D0181E]">
              BUILD NEW COMMENT-TO-DM RULE
            </h2>
            <button
              onClick={() => setIsCreating(false)}
              className="p-1 border border-black hover:bg-neutral-100"
            >
              <X className="w-5 h-5 text-black" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                  Flow Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Free Cheat Sheet Lead Magnet"
                  className="w-full bg-white border-2 border-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider focus:outline-none focus:bg-amber-50/20"
                />
              </div>

              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                  Trigger Keywords (comma separated)
                </label>
                <input
                  type="text"
                  required
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="e.g. GUIDE, CHEAT, SHEET, SEND"
                  className="w-full bg-white border-2 border-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider focus:outline-none focus:bg-amber-50/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                  Applies To
                </label>
                <select
                  value={scope}
                  onChange={(e) => {
                    const nextScope = e.target.value as "all" | "specific";
                    setScope(nextScope);

                    if (nextScope === "all") {
                      setSelectedMediaIds([]);
                    }
                  }}
                  className="w-full bg-white border-2 border-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider focus:outline-none"
                >
                  <option value="all">ALL POSTS & REELS</option>
                  <option value="specific">SPECIFIC POST ONLY</option>
                </select>
              </div>

              {scope === "specific" && (
                <div>
                  <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                    Select Instagram Posts
                  </label>

                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="w-full bg-white border-2 border-black px-4 py-2.5 text-xs font-black uppercase tracking-wider hover:bg-neutral-100"
                  >
                    {selectedMediaIds.length > 0
                      ? `${selectedMediaIds.length} POSTS SELECTED — CHANGE`
                      : "CHOOSE POSTS FROM INSTAGRAM"}
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                Automated Instagram DM Response
              </label>
              <textarea
                required
                rows={3}
                value={replyDm}
                onChange={(e) => setReplyDm(e.target.value)}
                placeholder="Hey! Here is your exclusive download link: https://yourbrand.com/blueprint. Hope this helps your business!"
                className="w-full bg-white border-2 border-black p-3 text-xs font-medium focus:outline-none"
              />
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                Tip: Include links and emojis to maximize click-through rate.
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-black mb-1.5">
                Public Comment Reply (Optional)
              </label>
              <input
                type="text"
                value={publicReply}
                onChange={(e) => setPublicReply(e.target.value)}
                placeholder="Sent to your DMs! Check requests 📥"
                className="w-full bg-white border-2 border-black px-4 py-2.5 text-xs font-bold uppercase tracking-wider focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="autoLike"
                checked={autoLike}
                onChange={(e) => setAutoLike(e.target.checked)}
                className="w-4 h-4 accent-black border-2 border-black"
              />
              <label
                htmlFor="autoLike"
                className="text-xs font-bold uppercase tracking-wider text-black cursor-pointer"
              >
                Automatically like the follower&apos;s comment to boost post
                algorithm engagement
              </label>
            </div>

            {saveError && (
              <p className="text-sm text-red-600 font-bold">{saveError}</p>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-2 border-black bg-white hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 text-xs font-black uppercase tracking-wider border-2 border-black bg-[#D0181E] text-white hover:bg-[#b01318] shadow-[3px_3px_0px_0px_#000] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? "Saving..." : "Save & Activate Flow"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rules List */}
      <div className="space-y-4">
        {rules.length === 0 ? (
          <div className="bg-white border-2 border-black p-12 text-center shadow-[5px_5px_0px_0px_#000] space-y-4">
            <Zap className="w-12 h-12 mx-auto text-neutral-300" />
            <div className="space-y-1">
              <h2 className="font-editorial text-2xl uppercase tracking-tight text-black">
                NO AUTOMATION FLOWS CONFIGURED
              </h2>
              <p className="text-xs font-semibold text-neutral-600 max-w-md mx-auto uppercase tracking-wider">
                Automations trigger instantaneous direct messages when followers
                comment specific keywords on your posts.
              </p>
            </div>
            <button
              onClick={() => setIsCreating(true)}
              className="px-6 py-2.5 bg-[#D0181E] text-white font-editorial uppercase tracking-wider text-sm border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#b01318]"
            >
              + Create First Flow
            </button>
          </div>
        ) : (
          rules.map((rule) => (
            <div
              key={rule.id}
              className={`bg-white border-2 border-black p-6 shadow-[5px_5px_0px_0px_#000] transition-all ${
                !rule.active ? "opacity-70 bg-neutral-50" : ""
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-black">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-editorial text-2xl uppercase tracking-tight text-black">
                      {rule.name}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 border border-black ${
                        rule.active
                          ? "bg-black text-white"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {rule.active ? "LIVE" : "PAUSED"}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Scope:{" "}
                    {rule.postScope === "all"
                      ? "All Posts & Reels"
                      : `${rule.selectedMediaIds?.length ?? 0} Selected Posts`}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className={`px-3 py-1.5 text-xs font-black uppercase tracking-wider border-2 border-black flex items-center gap-1.5 transition-colors ${
                      rule.active
                        ? "bg-black text-white hover:bg-neutral-800"
                        : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300"
                    }`}
                  >
                    {rule.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    onClick={() => onDeleteRule(rule.id)}
                    className="p-1.5 border-2 border-black text-neutral-500 hover:text-white hover:bg-[#D0181E] transition-colors"
                    title="Delete Flow"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Keyword badges */}
              <div className="py-4 space-y-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 block mb-1.5">
                    Trigger Keywords
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {rule.triggerKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="px-2.5 py-1 text-xs font-black uppercase tracking-wider bg-[#F6C8B5] border-2 border-black text-black"
                      >
                        &quot;{kw}&quot;
                      </span>
                    ))}
                  </div>
                </div>

                {/* Message preview */}
                <div className="p-3.5 bg-neutral-50 border-2 border-black/10 rounded-none space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#D0181E] block">
                    Automated Instagram Direct Message:
                  </span>
                  <p className="text-xs font-medium text-neutral-800 italic">
                    &ldquo;{rule.replyDmMessage}&rdquo;
                  </p>
                  {rule.publicCommentReply && (
                    <p className="text-[11px] font-semibold text-neutral-500 pt-1 border-t border-neutral-200">
                      Public reply: &ldquo;{rule.publicCommentReply}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Performance Stats */}
              <div className="pt-3 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4 text-xs font-bold uppercase tracking-wider text-neutral-600">
                <div className="flex items-center gap-6">
                  <span>
                    <strong className="text-black">
                      {rule.stats.triggersCount.toLocaleString()}
                    </strong>{" "}
                    Triggers
                  </span>
                  <span>
                    <strong className="text-black">
                      {rule.stats.dmsSent.toLocaleString()}
                    </strong>{" "}
                    DMs Delivered
                  </span>
                  <span>
                    <strong className="text-black">
                      {rule.stats.clickedCount.toLocaleString()}
                    </strong>{" "}
                    Clicks
                  </span>
                </div>
                <span className="text-[10px] text-neutral-400">
                  Created {new Date(rule.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Instagram Media Picker */}
      {isMediaPickerOpen && (
        <InstagramMediaPicker
          accountId={accountId}
          onClose={() => setIsMediaPickerOpen(false)}
          onConfirm={(ids) => {
            setSelectedMediaIds(ids);
            setIsMediaPickerOpen(false);
          }}
        />
      )}
    </div>
  );
};
