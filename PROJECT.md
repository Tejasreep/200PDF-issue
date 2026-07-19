# Document Navigation Engine

## Vision

We are building a document navigation engine that synchronizes a dynamic form with a PDF document.

The goal is not to edit PDFs.

The goal is to give users confidence that the data they enter is being mapped to the correct place inside a complex document.

Think of it as Google Maps for PDFs.

When a user focuses on a form field, the document should automatically navigate to the corresponding location, highlight the mapped region, and provide enough visual context for the user to understand where the value belongs.

The navigation should feel smooth, modern, and trustworthy.

---

## Problem

Today our system contains over 200 form fields.

Each field has its own highlighted PNG image showing where that field exists inside the PDF.

Example:

Field A -> highlight_001.png

Field B -> highlight_002.png

...

Field 200 -> highlight_200.png

This approach has several problems:

- difficult to maintain
- difficult to update when PDFs change
- storage overhead
- image generation pipeline
- duplicated assets
- impossible to scale

The images are only visual representations.

The real information is simply:

- page
- location
- rectangle

---

## Goal

Replace hundreds of static images with an intelligent document navigator.

Instead of swapping images, we should:

- load the PDF once
- maintain a coordinate mapping
- animate navigation
- animate highlights
- synchronize the form with the document

---

## User Experience

User clicks a field.

↓

Document automatically moves to the correct page.

↓

Viewer pans to the mapped area.

↓

Viewer zooms slightly.

↓

A highlight rectangle appears.

↓

User immediately understands

"Yes, this is the place I am editing."

The user should never question whether they are modifying the correct section.

Confidence is the primary UX goal.

---

## Core Concepts

Every field has metadata.

Field

- id
- label
- page
- rectangle
- section
- optional zoom

No images are stored.

Images are generated dynamically by rendering highlights.

---

## Mapping

Every field points to a location.

Example

{
    "fieldId": "policyNumber",
    "page": 3,
    "bounds": {
        "x": 0.42,
        "y": 0.58,
        "width": 0.15,
        "height": 0.03
    }
}

Coordinates should always be normalized between 0 and 1.

Never use absolute pixels.

---

## Components

Form Panel

Responsible for collecting data.

Document Navigator

Responsible for displaying the document.

Highlight Overlay

Draws animated rectangles.

Navigation Engine

Synchronizes form focus and document location.

Mapping Store

Stores field locations.

Admin Mapping Mode

Allows internal users to create mappings visually.

---

## Admin Mode

The system should include an editor.

Workflow

Select field

↓

Draw rectangle

↓

Save mapping

↓

Done

No Photoshop.

No image generation.

No manual screenshots.

---

## Long-Term Vision

The engine should eventually support:

- PDF.js
- multiple document templates
- bidirectional navigation
- search
- keyboard navigation
- validation
- progress indicators
- completed field visualization
- multiple highlights
- AI-assisted field mapping

This should become a reusable component rather than a feature tied to one application.

---

## Design Principles

- Minimize cognitive load.
- Always preserve document context.
- Smooth animations over abrupt changes.
- Never reload the document unnecessarily.
- Keep mappings data-driven.
- Separate rendering from mapping.
- Keep the architecture extensible.

Whenever implementing new functionality, ask:

"Does this increase the user's confidence that they are editing the correct location?"