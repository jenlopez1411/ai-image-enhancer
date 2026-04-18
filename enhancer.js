const Anthropic = require('@anthropic-ai/sdk');
const sharp = require('sharp');
const fs = require('fs');

const client = new Anthropic();

async function enhanceImage(inputPath, outputPath) {
  // Step 1 — Read the image and convert it to base64
  // Claude needs the image as base64 to analyze it
  const imageBuffer = fs.readFileSync(inputPath);
  const base64Image = imageBuffer.toString('base64');
  const mimeType = getMimeType(inputPath);

  console.log('Asking Claude to analyze the image...');

  // Step 2 — Send the image to Claude for analysis
  const response = await client.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: mimeType,
              data: base64Image
            }
          },
          {
            type: 'text',
            text: `Analyze this image and return ONLY a JSON object with no extra text.
            The JSON must follow this exact format:
            {
              "analysis": "one sentence describing the image and its issues",
              "brightness": a number between -100 and 100,
              "contrast": a number between -100 and 100,
              "saturation": a number between -100 and 100,
              "sharpness": a number between 0 and 3,
              "denoise": true or false,
              "enhancements": "one sentence describing what you improved"
            }`
          }
        ]
      }
    ]
  });

  // Step 3 — Parse Claude's response
  const rawText = response.content[0].text.trim();
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Claude did not return valid JSON');
  const instructions = JSON.parse(jsonMatch[0]);

  console.log('Claude says:', instructions.analysis);
  console.log('Applying enhancements with Sharp...');

  // Step 4 — Apply enhancements using Sharp
  let pipeline = sharp(inputPath);

  // Apply denoise (blur slightly to reduce noise)
  if (instructions.denoise) {
    pipeline = pipeline.blur(0.6);
  }

  // Apply brightness, contrast, saturation
  pipeline = pipeline.modulate({
    brightness: 1 + (instructions.brightness / 100),
    saturation: 1 + (instructions.saturation / 100)
  });

  // Apply contrast
  pipeline = pipeline.linear(
    1 + (instructions.contrast / 100),  // multiplier
    -(instructions.contrast / 100) * 128 // offset
  );

  // Apply sharpening
  if (instructions.sharpness > 0) {
    pipeline = pipeline.sharpen({
      sigma: instructions.sharpness,
      m1: 0.5,
      m2: 0.5
    });
  }

  // Save the enhanced image to the outputs folder
  await pipeline.toFile(outputPath);

  return {
    analysis: instructions.analysis,
    enhancements: instructions.enhancements
  };
}

// Helper — figure out the image type from the file extension
function getMimeType(filePath) {
  const ext = filePath.split('.').pop().toLowerCase();
  const types = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp'
  };
  return types[ext] || 'image/jpeg';
}

module.exports = { enhanceImage };
