# AI Image Enhancer

A full-stack web application that uses Claude AI to automatically analyze and enhance photos.

## Features
- Upload JPEG, PNG, or WebP images via drag and drop
- Claude AI analyzes each photo and determines optimal enhancement settings
- Applies real image processing (sharpening, denoising, brightness, contrast, saturation)
- Interactive before/after slider to compare original vs enhanced
- Download the enhanced image

## Tech Stack
- **Backend:** Node.js, Express
- **AI:** Anthropic Claude Vision API
- **Image Processing:** Sharp
- **Frontend:** Vanilla HTML, CSS, JavaScript

## How It Works
1. User uploads a photo via drag and drop or file picker
2. Image is sent to the Express backend
3. Server forwards the image to Claude Vision API as base64
4. Claude analyzes the photo and returns optimal enhancement parameters as JSON
5. Sharp applies the enhancements pixel by pixel
6. Enhanced image is returned to the browser
7. User compares before/after with an interactive slider and downloads the result

## Getting Started

### Prerequisites
- Node.js v18+
- Anthropic API key from [console.anthropic.com](https://console.anthropic.com)

### Installation
1. Clone the reposit
