"use client";

import { useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeInputProps {
    value?: string; // Format: "HH:mm"
    onChange?: (value: string) => void;
    className?: string;
    disabled?: boolean;
}

export function TimeInput({
    value = "09:00",
    onChange,
    className,
    disabled = false,
}: TimeInputProps) {
    const parseTime = (timeStr: string) => {
        const parts = timeStr?.split(":") || ["09", "00"];
        return {
            hours: parts[0] || "09",
            minutes: parts[1] || "00",
        };
    };

    const [localHours, setLocalHours] = useState("");
    const [localMinutes, setLocalMinutes] = useState("");
    const [hoursActive, setHoursActive] = useState(false);
    const [minutesActive, setMinutesActive] = useState(false);

    // Get display values - use local state when active, otherwise use prop value
    const { hours: propHours, minutes: propMinutes } = parseTime(value);
    const displayHours = hoursActive ? localHours : propHours;
    const displayMinutes = minutesActive ? localMinutes : propMinutes;

    const emitChange = (h: string, m: string) => {
        const paddedH = h.padStart(2, "0");
        const paddedM = m.padStart(2, "0");
        onChange?.(`${paddedH}:${paddedM}`);
    };

    const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, ""); // Only digits

        if (val.length > 2) val = val.slice(-2);

        const numVal = parseInt(val, 10);
        if (!isNaN(numVal) && numVal > 23) val = "23";

        setLocalHours(val);
        emitChange(val || "00", minutesActive ? localMinutes : propMinutes);
    };

    const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, ""); // Only digits

        if (val.length > 2) val = val.slice(-2);

        const numVal = parseInt(val, 10);
        if (!isNaN(numVal) && numVal > 59) val = "59";

        setLocalMinutes(val);
        emitChange(hoursActive ? localHours : propHours, val || "00");
    };

    const handleHoursFocus = () => {
        setLocalHours(propHours);
        setHoursActive(true);
    };

    const handleHoursBlur = () => {
        const finalVal = (localHours || "00").padStart(2, "0");
        emitChange(finalVal, minutesActive ? localMinutes : propMinutes);
        setHoursActive(false);
    };

    const handleMinutesFocus = () => {
        setLocalMinutes(propMinutes);
        setMinutesActive(true);
    };

    const handleMinutesBlur = () => {
        const finalVal = (localMinutes || "00").padStart(2, "0");
        emitChange(hoursActive ? localHours : propHours, finalVal);
        setMinutesActive(false);
    };

    return (
        <div className={cn("flex items-center gap-1", className)}>
            <Clock className="h-4 w-4 text-muted-foreground mr-1" />
            <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={displayHours}
                onChange={handleHoursChange}
                onFocus={handleHoursFocus}
                onBlur={handleHoursBlur}
                disabled={disabled}
                placeholder="00"
                className="w-10 h-10 text-center rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            />
            <span className="text-foreground font-bold text-lg">:</span>
            <input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={displayMinutes}
                onChange={handleMinutesChange}
                onFocus={handleMinutesFocus}
                onBlur={handleMinutesBlur}
                disabled={disabled}
                placeholder="00"
                className="w-10 h-10 text-center rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
            />
            <span className="text-muted-foreground text-sm ml-1">uur</span>
        </div>
    );
}
