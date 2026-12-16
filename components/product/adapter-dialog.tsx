"use client";

import Image from "next/image";
import { buttonClass } from "@/components/ui/button";
import { CloseButton, Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { adapterGuide } from "@/lib/data/adapters";
import { getImageUrl } from "@/lib/data/images";
import { cn } from "@/lib/utils";

interface AdapterDialogProps {
  selected?: string;
  available?: string[];
  onSelect?: (type: string) => void;
  className?: string;
}

export function AdapterDialog({ selected, available, onSelect, className }: AdapterDialogProps) {
  return (
    <Dialog>
      <DialogTrigger className={cn("link min-h-6 text-sm", className)}>Which adapter do I need?</DialogTrigger>
      <DialogContent>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white py-4 pl-5 pr-2.5 md:pl-7">
          <div>
            <DialogTitle className="heading text-xl md:text-2xl">Which adapter do I need?</DialogTitle>
            <DialogDescription className="mt-1.5 max-w-lg text-[0.9375rem] text-soft">
              Lift the wiper arm, take the old blade off and look at the bare end. Match it to the arm on the right of each picture.
            </DialogDescription>
          </div>
          <CloseButton />
        </div>
        <ul className="px-5 md:px-7">
          {adapterGuide.map(({ type, arm, look, image }) => (
            <li key={type} className="grid grid-cols-[3rem_1fr] items-center gap-x-4 gap-y-3 border-b border-line py-5 last:border-b-0 md:grid-cols-[3.5rem_17rem_1fr_auto] md:gap-x-6">
              <span className="heading grid size-12 place-items-center rounded-md bg-gold text-lg text-ink">{type}</span>
              <div className="relative aspect-[843/180]">
                <Image src={getImageUrl(image)} alt={`Adapter ${type} and the arm it fits`} fill sizes="272px" className="object-contain" />
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="font-medium">{arm}</p>
                <p className="text-sm text-soft">{look}</p>
              </div>
              {onSelect && available?.includes(type) && (
                <DialogClose onClick={() => onSelect(type)} className={buttonClass({ variant: selected === type ? "ink" : "outline" }, "col-span-2 md:col-span-1")}>
                  {selected === type ? "Selected" : `Choose ${type}`}
                </DialogClose>
              )}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
