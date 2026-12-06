import { PDFParse } from "pdf-parse";
import { parseResumeText } from "../utils/resumeTextParser.js";

export const parseResume = async (req, res, next) => {
    let parser;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a resume.",
            });
        }

        // Validate PDF signature
        const fileSignature = req.file.buffer
            .subarray(0, 5)
            .toString();

        if (fileSignature !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file.",
            });
        }

        // Initialize PDF parser
        parser = new PDFParse({
            data: req.file.buffer,
        });

        // Extract raw text
        const result = await parser.getText();
        const extractedText = result.text.trim();

        if (!extractedText) {
            return res.status(422).json({
                success: false,
                message: "No readable text found. This may be a scanned PDF.",
            });
        }

        // Convert raw text into structured profile data
        const structuredProfile = parseResumeText(extractedText);

        return res.status(200).json({
            success: true,
            message: "Resume processed successfully.",
            extractedText,
            structuredProfile,
        });

    } catch (error) {
        next(error);

    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};