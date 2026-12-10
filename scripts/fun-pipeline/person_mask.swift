// person_mask: Apple Vision person segmentation for a list of images.
//   person_mask <out-dir> <image>...     -> <out-dir>/<basename>.png (8-bit mask, same size as the image as displayed)
// Built by mv_prep.py with: xcrun swiftc -O -o bin/person_mask person_mask.swift -framework Vision -framework AppKit
import Foundation
import Vision
import AppKit
import CoreImage

let args = CommandLine.arguments
let outDir = args[1]
let ctx = CIContext()
for path in args.dropFirst(2) {
    autoreleasepool {
        let url = URL(fileURLWithPath: path)
        guard let ci = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("skip \(path)"); return }
        let req = VNGeneratePersonSegmentationRequest()
        req.qualityLevel = .accurate
        req.outputPixelFormat = kCVPixelFormatType_OneComponent8
        let h = VNImageRequestHandler(ciImage: ci, options: [:])
        do { try h.perform([req]) } catch { print("fail \(path)"); return }
        guard let pb = req.results?.first?.pixelBuffer else { print("none \(path)"); return }
        var m = CIImage(cvPixelBuffer: pb)
        let sx = ci.extent.width / m.extent.width, sy = ci.extent.height / m.extent.height
        m = m.transformed(by: CGAffineTransform(scaleX: sx, y: sy))
        let name = (url.deletingPathExtension().lastPathComponent) + ".png"
        let out = URL(fileURLWithPath: outDir).appendingPathComponent(name)
        if let cg = ctx.createCGImage(m, from: CGRect(x: 0, y: 0, width: ci.extent.width, height: ci.extent.height), format: .L8, colorSpace: CGColorSpaceCreateDeviceGray()) {
            let rep = NSBitmapImageRep(cgImage: cg)
            try? rep.representation(using: .png, properties: [:])?.write(to: out)
        }
    }
}
