# Homework submissions

## ADDED Requirements

### Requirement: independent homework folders

Each homework SHALL be delivered below `homeworks/K3441/Меньшенин Евгений Андреевич/hwN` with enough source and instructions to review that homework.

#### Scenario: reviewer opens a homework

- **WHEN** the reviewer follows that homework's README
- **THEN** its report and source files are available and the coding exercise can be run independently.

### Requirement: accessible recipe site

HW2 SHALL improve the lab site's HTML accessibility and retain observed browser audit evidence.

#### Scenario: keyboard and assistive-technology navigation

- **WHEN** a user navigates the site with a keyboard or accessibility tree
- **THEN** controls expose meaningful names, form fields expose labels, focus is visible and content follows understandable landmarks and headings.

### Requirement: CSS-variable themes

HW3 SHALL provide two complete themes through CSS variables.

#### Scenario: user changes theme

- **WHEN** a user changes the theme through the page control
- **THEN** page surfaces, text and controls use the chosen theme and the preference survives reload.

### Requirement: SVG sprite

HW4 SHALL define icons in one SVG sprite and render icon instances through symbol references.

#### Scenario: an icon is displayed

- **WHEN** a page displays an icon
- **THEN** its geometry comes from a shared sprite symbol and its accessible treatment matches whether it conveys meaning or is decorative.

### Requirement: Vue learning application

HW5 SHALL implement the exercises in the referenced manual with runnable source, npm instructions and actual screenshots.

#### Scenario: reviewer builds and runs the app

- **WHEN** the reviewer installs the locked dependencies and runs the documented scripts
- **THEN** the Vue application builds and its demonstrated components operate as described.
