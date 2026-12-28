"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { assets } from "@/lib/mock/inventory";
import { Dialog } from "./dialog";
import { useAdditions } from "./additions";

async function decode(source: CanvasImageSource, width: number, height: number) {
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1280 / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(frame.data, frame.width, frame.height)?.data;
}

export function ScanQR() {
  const [open, setOpen] = useState(false);
  return <>
    <Button icon={QrCode} onClick={() => setOpen(true)}>Scan QR</Button>
    <Dialog title="Scan QR" open={open} onClose={() => setOpen(false)} width={470}>
      <Scanner close={() => setOpen(false)} />
    </Dialog>
  </>;
}

function Scanner({ close }: { close: () => void }) {
  const router = useRouter();
  const { assets: local } = useAdditions();
  const [error, setError] = useState("");
  const [camera, setCamera] = useState(false);
  const [code, setCode] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    if (!code) return;
    const record = [...assets, ...local].find(a => a.tag.toUpperCase() === code.trim().toUpperCase());
    if (record) {
      close();
      router.push("/inventory/assets/" + encodeURIComponent(record.id));
    }
  }, [code, close, local, router]);

  useEffect(() => {
    if (!camera) return;
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: number;
    const stop = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach(t => t.stop());
    };
    const fail = () => {
      if (stopped) return;
      setCamera(false);
      setError("Camera unavailable. Allow camera access on HTTPS or localhost, or choose a QR image.");
    };
    async function scan() {
      const el = video.current;
      if (stopped || !el) return;
      try {
        const tag = el.videoWidth ? await decode(el, el.videoWidth, el.videoHeight) : null;
        if (stopped) return;
        if (tag) { setCamera(false); setCode(tag); }
        else timer = window.setTimeout(scan, 220);
      } catch { fail(); }
    }
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        const el = video.current;
        if (stopped || !el) return stop();
        el.srcObject = stream;
        await el.play();
        await scan();
      } catch { fail(); }
    }
    void start();
    return stop;
  }, [camera]);

  async function read(file: File) {
    setCamera(false);
    setError("");
    setCode("");
    try {
      const image = await createImageBitmap(file);
      try {
        const tag = await decode(image, image.width, image.height);
        if (!active.current) return;
        if (tag) setCode(tag);
        else setError("No QR code found. Try a clearer image.");
      } finally { image.close(); }
    } catch { setError("Could not read this image. Try a PNG or JPEG."); }
  }

  return <>
    <p className="text-sm">Scan a printed asset label or select a photo. Images stay on this device.</p>
    {camera && <video muted playsInline ref={video} className="w-full rounded-control" />}
    <Button onClick={() => { setCode(""); setError(""); setCamera(!camera); }}>
      {camera ? "Stop camera" : "Use camera"}
    </Button>
    <Field label="QR image"><Input type="file" accept="image/*" onChange={e => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) void read(file);
    }} /></Field>
    {(error || (code && ![...assets, ...local].some(a => a.tag.toUpperCase() === code.trim().toUpperCase()))) &&
      <p role="alert" className="text-sm text-danger">{error || "No matching asset in this browser."}</p>}
  </>;
}
