"use client"

import Image, { ImageProps } from "next/image";

function S3Image({ src, alt, ...props }: ImageProps) {
  let url = src;
  if (typeof src === 'string') {
    url = `/assets/${src}`;
  }

  return (
    <Image
      src={url}
      alt={alt}
      {...props}
    />
  )
}

export default S3Image