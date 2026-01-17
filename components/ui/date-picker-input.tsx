"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

function formatDate(date: Date | undefined) {
    if (!date) {
        return ""
    }

    // Using nl-NL for Dutch context as seen in the application
    return date.toLocaleDateString("nl-NL", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    })
}

function isValidDate(date: Date | undefined) {
    if (!date) {
        return false
    }
    return !isNaN(date.getTime())
}

interface DatePickerInputProps {
    value?: Date
    onChange?: (date: Date | undefined) => void
    placeholder?: string
    className?: string
}

export function DatePickerInput({
    value: selectedDate,
    onChange,
    placeholder = "Selecteer datum",
    className
}: DatePickerInputProps) {
    const [open, setOpen] = React.useState(false)
    const [month, setMonth] = React.useState<Date | undefined>(selectedDate)
    const [inputValue, setInputValue] = React.useState(formatDate(selectedDate))

    // Update input value when prop changes
    React.useEffect(() => {
        setInputValue(formatDate(selectedDate))
        if (selectedDate) {
            setMonth(selectedDate)
        }
    }, [selectedDate])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value)
        const date = new Date(e.target.value)
        if (isValidDate(date)) {
            onChange?.(date)
            setMonth(date)
        } else if (e.target.value === "") {
            onChange?.(undefined)
        }
    }

    const handleDateSelect = (date: Date | undefined) => {
        onChange?.(date)
        setInputValue(formatDate(date))
        setOpen(false)
    }

    return (
        <div className={cn("relative flex gap-2", className)}>
            <Input
                value={inputValue}
                placeholder={placeholder}
                className="bg-background border-input text-foreground placeholder:text-muted-foreground pr-10"
                onChange={handleInputChange}
                onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                        e.preventDefault()
                        setOpen(true)
                    }
                }}
            />
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="ghost"
                        className="absolute top-1/2 right-2 size-6 -translate-y-1/2 text-muted-foreground hover:text-foreground hover:bg-accent p-0 h-6 w-6"
                    >
                        <CalendarIcon className="size-3.5" />
                        <span className="sr-only">Selecteer datum</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    className="w-auto overflow-hidden p-0 bg-popover border-border"
                    align="end"
                    alignOffset={-8}
                    sideOffset={10}
                >
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        month={month}
                        onMonthChange={setMonth}
                        onSelect={handleDateSelect}
                        className="bg-popover text-popover-foreground [&_select]:bg-popover [&_select]:text-popover-foreground [&_option]:bg-popover [&_option]:text-popover-foreground"
                        captionLayout="dropdown"
                        fromYear={1900}
                        toYear={2100}
                    />
                </PopoverContent>
            </Popover>
        </div>
    )
}
