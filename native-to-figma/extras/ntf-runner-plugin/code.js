// Native to Figma Runner — code.js
// Receives a script string from the UI and runs it in a proper plugin context

figma.showUI(__html__, { width: 480, height: 560, title: "Native to Figma Runner" });

figma.ui.onmessage = async (msg) => {
  if (msg.type === "run-script") {
    try {
      const PROJECT_ID = msg.projectId || "[NTF: Untitled]";
      const page = figma.currentPage;

      // Safe re-run: clear previous frames for this project
      const stale = page.children.filter(
        n => n.type === "FRAME" && n.name.startsWith(PROJECT_ID)
      );
      for (const f of stale) f.remove();

      // Load fonts
      await figma.loadFontAsync({ family: "Inter", style: "Regular" });
      await figma.loadFontAsync({ family: "Inter", style: "Medium" });
      await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
      await figma.loadFontAsync({ family: "Inter", style: "Bold" });
      await figma.loadFontAsync({ family: "Roboto", style: "Regular" });
      await figma.loadFontAsync({ family: "Roboto", style: "Medium" });
      await figma.loadFontAsync({ family: "Roboto", style: "Bold" });

      // Helper functions available to the script
      function hexToRgb(hex) {
        if (!hex || hex === "transparent") return null;
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        return { r, g, b };
      }

      function createFrame(name, opts = {}) {
        const f = figma.createFrame();
        f.name = name;
        if (opts.w !== undefined && opts.h !== undefined) f.resize(opts.w, opts.h);
        else if (opts.w !== undefined) f.resize(opts.w, 100);
        if (opts.dir && opts.dir !== "NONE") {
          f.layoutMode = opts.dir;
          f.primaryAxisSizingMode = opts.primarySize || "AUTO";
          f.counterAxisSizingMode = opts.counterSize || "FIXED";
          f.itemSpacing = opts.gap || 0;
          f.primaryAxisAlignItems = opts.mainAlign || "MIN";
          f.counterAxisAlignItems = opts.crossAlign || "MIN";
        }
        if (opts.pad !== undefined) {
          const p = typeof opts.pad === "number"
            ? { top: opts.pad, bottom: opts.pad, left: opts.pad, right: opts.pad }
            : opts.pad;
          f.paddingTop = p.top || 0; f.paddingBottom = p.bottom || 0;
          f.paddingLeft = p.left || 0; f.paddingRight = p.right || 0;
        }
        if (!opts.bg || opts.bg === "transparent") {
          f.fills = [];
        } else {
          f.fills = [{ type: "SOLID", color: hexToRgb(opts.bg) }];
        }
        if (opts.radius) f.cornerRadius = opts.radius;
        if (opts.stroke) {
          f.strokes = [{ type: "SOLID", color: hexToRgb(opts.stroke) }];
          f.strokeWeight = opts.strokeW || 1;
        }
        if (opts.radius) f.clipsContent = true;
        return f;
      }

      function addText(container, content, opts = {}) {
        const text = figma.createText();
        text.fontName = { family: opts.family || "Inter", style: opts.style || "Regular" };
        text.fontSize = opts.size || 14;
        text.characters = content;
        if (opts.color) text.fills = [{ type: "SOLID", color: hexToRgb(opts.color) }];
        if (opts.width) { text.textAutoResize = "HEIGHT"; text.resize(opts.width, text.height); }
        if (opts.align) text.textAlignHorizontal = opts.align;
        container.appendChild(text);
        return text;
      }

      function createRect(container, name, opts = {}) {
        const r = figma.createRectangle();
        r.name = name;
        r.resize(opts.w || 100, opts.h || 44);
        if (opts.bg) r.fills = [{ type: "SOLID", color: hexToRgb(opts.bg) }];
        else r.fills = [];
        if (opts.radius) r.cornerRadius = opts.radius;
        if (opts.stroke) {
          r.strokes = [{ type: "SOLID", color: hexToRgb(opts.stroke) }];
          r.strokeWeight = opts.strokeW || 1;
        }
        container.appendChild(r);
        return r;
      }

      // Execute the user-provided screen builder script
      // The script receives: PROJECT_ID, page, createFrame, addText, createRect, hexToRgb
      const scriptFn = new Function(
        "PROJECT_ID", "page", "createFrame", "addText", "createRect", "hexToRgb",
        msg.script
      );
      const screens = scriptFn(PROJECT_ID, page, createFrame, addText, createRect, hexToRgb);

      // Layout screens left to right
      if (Array.isArray(screens) && screens.length > 0) {
        let xOffset = 0;
        for (const s of screens) {
          s.primaryAxisSizingMode = "FIXED";
          s.counterAxisSizingMode = "FIXED";
          s.resize(s.width || 390, s.height || 844);
          s.clipsContent = true;
          s.x = xOffset;
          s.y = 0;
          page.appendChild(s);
          xOffset += (s.width || 390) + 80;
        }
        figma.viewport.scrollAndZoomIntoView(screens);
        figma.ui.postMessage({ type: "success", count: screens.length });
      } else {
        figma.ui.postMessage({ type: "error", message: "Script must return an array of frames." });
      }

    } catch (err) {
      figma.ui.postMessage({ type: "error", message: err.message });
    }
  }

  if (msg.type === "close") {
    figma.closePlugin();
  }
};
