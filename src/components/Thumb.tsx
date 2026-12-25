"use client";

import { useEffect, useState } from "react";
import { pastelForId } from "@/lib/pastel";

export default function Thumb({
  id,
  src,
  className,
}: {
  id: string;
  src: string | null;
  className: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  return (
    <div className={className} style={{ background: pastelForId(id) }}>
      {src && !failed && (
        <img
          src={src}
          alt=""
          className="thumb__img"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
