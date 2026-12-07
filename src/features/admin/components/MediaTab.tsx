import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Images, Plus, Trash2, Upload, Video, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  MediaItem,
  parseVideoSource,
  readImageFileAsDataUrl,
} from "@/lib/adminStore";

interface MediaTabProps {
  mediaItems: MediaItem[];
  onAddMedia: (item: MediaItem) => void;
  onDeleteMedia: (id: string) => void;
}

export function MediaTab({ mediaItems, onAddMedia, onDeleteMedia }: MediaTabProps) {
  const [mediaKind, setMediaKind] = useState<"image" | "video">("image");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaCategory, setMediaCategory] = useState("Utsav Photos");
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const addVideoUrlToList = () => {
    const clean = videoUrlInput.trim();
    if (!clean) return;
    setVideoUrls((prev) => [...prev, clean]);
    setVideoUrlInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTitle.trim()) return;

    if (mediaKind === "image") {
      if (imageUrls.length === 0) return;
      const item: MediaItem = {
        id: `MED-${Date.now().toString().slice(-4)}`,
        kind: "image",
        title: mediaTitle.trim(),
        category: mediaCategory,
        url: imageUrls[0] || "",
        urls: imageUrls,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onAddMedia(item);
      setMediaTitle("");
      setImageUrls([]);
      return;
    }

    const finalVideos = videoUrlInput.trim()
      ? [...videoUrls, videoUrlInput.trim()]
      : videoUrls;
    if (finalVideos.length === 0) return;

    const item: MediaItem = {
      id: `MED-${Date.now().toString().slice(-4)}`,
      kind: "video",
      title: mediaTitle.trim(),
      category: mediaCategory,
      url: finalVideos[0] || "",
      urls: finalVideos,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddMedia(item);
    setMediaTitle("");
    setVideoUrlInput("");
    setVideoUrls([]);
  };

  return (
    <Card className="rounded-xl border-border/80 shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/60">
        <div>
          <CardTitle className="font-display text-lg text-maroon">
            Gallery Event Albums & Video URLs
          </CardTitle>
          <CardDescription className="text-xs">
            Upload 1 or multiple images grouped under an Event Album (clicking the cover image opens all photos), or add Video URLs
          </CardDescription>
        </div>
        <Link to="/gallery/$slug" params={{ slug: "utsav-photos" }}>
          <Button variant="outline" size="sm" className="text-xs border-gold text-maroon">
            Open Public Gallery →
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="pt-5 space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gold/40 bg-background p-4 space-y-4"
        >
          <div className="inline-flex rounded-lg bg-secondary p-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setMediaKind("image");
                setMediaCategory("Utsav Photos");
                setVideoUrlInput("");
                setVideoUrls([]);
              }}
              className={`rounded-md px-3 py-1.5 font-semibold transition inline-flex items-center gap-1.5 ${
                mediaKind === "image" ? "bg-maroon text-gold-foreground" : "text-maroon"
              }`}
            >
              <Images className="h-3.5 w-3.5" /> Event Photos (Multi-Upload)
            </button>
            <button
              type="button"
              onClick={() => {
                setMediaKind("video");
                setMediaCategory("Utsav Videos");
                setImageUrls([]);
              }}
              className={`rounded-md px-3 py-1.5 font-semibold transition inline-flex items-center gap-1.5 ${
                mediaKind === "video" ? "bg-maroon text-gold-foreground" : "text-maroon"
              }`}
            >
              <Video className="h-3.5 w-3.5" /> Event Videos (Multi-URL)
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-maroon">
              {mediaKind === "image" ? "Event / Album Title *" : "Video Title *"}
              <Input
                required
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                placeholder={
                  mediaKind === "image"
                    ? "e.g. Prakat Din Palkhi Darshan 2026"
                    : "e.g. Thursday Palkhi Live"
                }
                className="mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-maroon">
              Gallery Category
              <select
                value={mediaCategory}
                onChange={(e) => setMediaCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-input bg-background px-2.5 py-2 text-xs"
              >
                {mediaKind === "image" ? (
                  <>
                    <option>Utsav Photos</option>
                    <option>Swami Wallpapers</option>
                    <option>Other Deities</option>
                    <option>Math Heritage</option>
                  </>
                ) : (
                  <>
                    <option>Utsav Videos</option>
                    <option>Daily Aarti</option>
                    <option>Prakat Din</option>
                  </>
                )}
              </select>
            </label>
          </div>

          {mediaKind === "image" ? (
            <div className="space-y-3">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gold/70 bg-secondary/40 px-4 py-4 text-xs font-bold text-maroon hover:bg-secondary transition">
                <Upload className="h-4 w-4 text-primary" />
                <span>Choose 1 or Multiple Images from Device</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length === 0) return;
                    const loaded = await Promise.all(files.map((f) => readImageFileAsDataUrl(f)));
                    setImageUrls((prev) => [...prev, ...loaded]);
                    if (!mediaTitle && files[0]) {
                      setMediaTitle(files[0].name.replace(/\.[^.]+$/, ""));
                    }
                    e.target.value = "";
                  }}
                />
              </label>

              {imageUrls.length > 0 && (
                <div className="rounded-lg border border-border bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700">
                      ✓ {imageUrls.length} {imageUrls.length === 1 ? "photo" : "photos"} selected (first photo is Event Cover)
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageUrls([])}
                      className="text-[11px] text-destructive hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {imageUrls.map((src, idx) => (
                      <div key={idx} className="relative group aspect-square rounded overflow-hidden border">
                        <img src={src} alt={`Upload ${idx + 1}`} className="h-full w-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute bottom-0.5 left-0.5 rounded bg-maroon/90 px-1 text-[9px] font-bold text-gold">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 rounded-full bg-black/70 p-0.5 text-white opacity-0 group-hover:opacity-100 transition"
                          title="Remove photo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
                <label className="flex-1 block text-xs font-semibold text-maroon">
                  Video URL (YouTube Link / Shorts / MP4 URL) *
                  <Input
                    required={videoUrls.length === 0}
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                    className="mt-1 text-xs"
                  />
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addVideoUrlToList}
                  className="h-9 border-gold text-maroon hover:bg-gold text-xs shrink-0"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Video to Album
                </Button>
              </div>
              {videoUrls.length > 0 && (
                <div className="rounded-lg border border-border bg-card p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700">
                      ✓ {videoUrls.length} {videoUrls.length === 1 ? "video" : "videos"} added to this Event Album
                    </span>
                    <button
                      type="button"
                      onClick={() => setVideoUrls([])}
                      className="text-[11px] text-destructive hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                  <ul className="space-y-1">
                    {videoUrls.map((u, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded bg-secondary/50 px-2.5 py-1 text-[11px]"
                      >
                        <span className="truncate font-mono text-maroon">
                          {idx + 1}. {u}
                        </span>
                        <button
                          type="button"
                          onClick={() => setVideoUrls((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-destructive hover:underline shrink-0"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <Button type="submit" className="bg-gradient-saffron text-white text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" />
            {mediaKind === "image" ? "Publish Photo Album to Gallery" : "Publish Video Album to Gallery"}
          </Button>
        </form>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
            Published Gallery Items ({mediaItems.length})
          </h4>
          {mediaItems.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No custom uploaded event albums or video URLs yet. Use the form above to publish to the gallery.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {mediaItems.map((item) => {
                const parsed = item.kind === "video" ? parseVideoSource(item.url) : null;
                const itemCount = item.urls?.length || 1;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border bg-background overflow-hidden flex flex-col"
                  >
                    <div className="relative h-40 bg-black/5 overflow-hidden">
                      {item.kind === "image" ? (
                        <>
                          <img src={item.url} alt={item.title} className="h-full w-full object-cover" />
                          {itemCount > 1 && (
                            <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold text-gold">
                              {itemCount} Photos
                            </span>
                          )}
                        </>
                      ) : parsed?.kind === "youtube" ? (
                        <>
                          <iframe
                            src={parsed.src}
                            title={item.title}
                            className="h-full w-full"
                            allowFullScreen
                          />
                          {itemCount > 1 && (
                            <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold text-gold">
                              {itemCount} Videos
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <video src={item.url} controls className="h-full w-full object-cover" />
                          {itemCount > 1 && (
                            <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold text-gold">
                              {itemCount} Videos
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <div className="p-3 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-maroon line-clamp-1">{item.title}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Badge variant="outline" className="text-[10px]">
                            {item.category}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">{item.createdAt}</span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteMedia(item.id)}
                        className="h-7 px-2 text-destructive hover:bg-destructive/10 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
