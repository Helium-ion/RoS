(function (root, factory) {
    "use strict";
    var api = factory();
    if (typeof module === "object" && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.ShapeViewerCore = api;
        if (root.document) {
            if (root.document.readyState === "loading") {
                root.document.addEventListener("DOMContentLoaded", function () {
                    api.init(root);
                });
            } else {
                api.init(root);
            }
        }
    }
})(typeof window !== "undefined" ? window : globalThis, function () {
    "use strict";

    // The game's original color hex values (src/js/game/colors.js).
    var COLORS = [
        { code: "r", id: "red", name: "红色", english: "Red", hex: "#ff666a" },
        { code: "g", id: "green", name: "绿色", english: "Green", hex: "#78ff66" },
        { code: "b", id: "blue", name: "蓝色", english: "Blue", hex: "#66a7ff" },
        { code: "y", id: "yellow", name: "黄色", english: "Yellow", hex: "#fcf52a" },
        { code: "p", id: "purple", name: "紫色", english: "Purple", hex: "#dd66ff" },
        { code: "c", id: "cyan", name: "青色", english: "Cyan", hex: "#00fcff" },
        { code: "u", id: "uncolored", name: "无色", english: "Uncolored", hex: "#aaaaaa" },
        { code: "w", id: "white", name: "白色", english: "White", hex: "#ffffff" },
    ];
    var COLORS_BY_CODE = {};
    COLORS.forEach(function (color) {
        COLORS_BY_CODE[color.code] = color;
    });

    var SHAPES = [
        { code: "R", id: "rect", name: "方块", english: "Rectangle" },
        { code: "C", id: "circle", name: "圆形", english: "Circle" },
        { code: "S", id: "star", name: "星形", english: "Star" },
        { code: "W", id: "windmill", name: "风车", english: "Windmill" },
    ];
    var SHAPES_BY_CODE = {};
    SHAPES.forEach(function (shape) {
        SHAPES_BY_CODE[shape.code] = shape;
    });

    var DEFAULT_GRID16 = "uuuuuuuuuuuuuuuu";
    var DEFAULT_CLASSIC = "CuCuCuCu";
    var PREVIEW_SIZE = 640;

    function normalizeCode(raw) {
        return String(raw === null || raw === undefined ? "" : raw)
            .trim()
            .replace(/\./g, ":");
    }

    /**
     * Parse either a RoS 16-cell shape code or a vanilla shapez code.
     * @param {string} raw
     * @returns {{ok: true, mode: string, code: string, grid16?: string[], layers?: Array}|{ok: false, error: string}}
     */
    function parseCode(raw) {
        var code = normalizeCode(raw);
        if (!code) {
            return { ok: false, error: "请输入短代码。" };
        }

        // A RoS shape is exactly 16 lowercase color codes, with no shape letters.
        if (code.length === 16 && code.indexOf(":") === -1) {
            var grid = new Array(16);
            for (var index = 0; index < 16; ++index) {
                var color = code.charAt(index);
                if (!COLORS_BY_CODE[color]) {
                    return {
                        ok: false,
                        error:
                            "第 " +
                            (index + 1) +
                            " 个颜色码 “" +
                            color +
                            "” 无效。RoS 短码只能包含 r、g、b、y、p、c、u、w。",
                    };
                }
                grid[index] = color;
            }
            return { ok: true, mode: "grid16", code: code, grid16: grid };
        }

        var layerTexts = code.split(":");
        if (layerTexts.length < 1 || layerTexts.length > 4) {
            return { ok: false, error: "原版图形短码最多包含 4 层，层之间用 : 分隔。" };
        }

        var layers = [];
        for (var layerIndex = 0; layerIndex < layerTexts.length; ++layerIndex) {
            var text = layerTexts[layerIndex];
            if (text.length !== 8) {
                return {
                    ok: false,
                    error:
                        "第 " +
                        (layerIndex + 1) +
                        " 层长度应为 8 个字符（4 个象限 × 2），当前为 " +
                        text.length +
                        "。",
                };
            }
            var quadrants = [null, null, null, null];
            var anyFilled = false;
            for (var quad = 0; quad < 4; ++quad) {
                var shapeText = text.charAt(quad * 2);
                var colorText = text.charAt(quad * 2 + 1);
                if (shapeText === "-" && colorText === "-") {
                    continue;
                }
                if (!SHAPES_BY_CODE[shapeText]) {
                    return {
                        ok: false,
                        error:
                            "第 " +
                            (layerIndex + 1) +
                            " 层第 " +
                            (quad + 1) +
                            " 个象限的形状码 “" +
                            shapeText +
                            "” 无效。可用形状码：R、C、S、W，空象限写作 --。",
                    };
                }
                if (!COLORS_BY_CODE[colorText]) {
                    return {
                        ok: false,
                        error:
                            "第 " +
                            (layerIndex + 1) +
                            " 层第 " +
                            (quad + 1) +
                            " 个象限的颜色码 “" +
                            colorText +
                            "” 无效。",
                    };
                }
                quadrants[quad] = { shape: shapeText, color: colorText };
                anyFilled = true;
            }
            if (!anyFilled) {
                return {
                    ok: false,
                    error: "第 " + (layerIndex + 1) + " 层没有任何非空象限。",
                };
            }
            layers.push(quadrants);
        }
        return {
            ok: true,
            mode: "classic",
            code: layers
                .map(function (layer) {
                    return layer
                        .map(function (quadrant) {
                            return quadrant ? quadrant.shape + quadrant.color : "--";
                        })
                        .join("");
                })
                .join(":"),
            layers: layers,
        };
    }

    function encodeGrid16(cells) {
        return cells.join("");
    }

    function encodeClassic(layers) {
        return layers
            .map(function (layer) {
                return layer
                    .map(function (quadrant) {
                        return quadrant ? quadrant.shape + quadrant.color : "--";
                    })
                    .join("");
            })
            .join(":");
    }

    function cloneClassicLayers(layers) {
        return layers.map(function (layer) {
            return layer.map(function (quadrant) {
                return quadrant
                    ? { shape: quadrant.shape, color: quadrant.color }
                    : null;
            });
        });
    }

    function createDefaultClassicLayers() {
        return [
            [
                { shape: "C", color: "u" },
                { shape: "C", color: "u" },
                { shape: "C", color: "u" },
                { shape: "C", color: "u" },
            ],
        ];
    }

    function defaultGrid16Cells() {
        return new Array(16).fill("u");
    }

    function randomGrid16(rng) {
        var random = rng || Math.random;
        var cells = new Array(16);
        for (var index = 0; index < 16; ++index) {
            cells[index] = COLORS[Math.floor(random() * COLORS.length)].code;
        }
        return cells;
    }

    function randomClassicLayers(rng) {
        var random = rng || Math.random;
        var layerCount = 1 + Math.floor(random() * 4);
        var layers = [];
        for (var layerIndex = 0; layerIndex < layerCount; ++layerIndex) {
            var layer = [null, null, null, null];
            var anyFilled = false;
            for (var quad = 0; quad < 4; ++quad) {
                // Mostly filled, with occasional empty quadrants so random shapes vary more.
                if (random() < 0.16) {
                    continue;
                }
                layer[quad] = {
                    shape: SHAPES[Math.floor(random() * SHAPES.length)].code,
                    color: COLORS[Math.floor(random() * COLORS.length)].code,
                };
                anyFilled = true;
            }
            if (!anyFilled) {
                layer[0] = {
                    shape: SHAPES[Math.floor(random() * SHAPES.length)].code,
                    color: COLORS[Math.floor(random() * COLORS.length)].code,
                };
            }
            layers.push(layer);
        }
        return layers;
    }

    function safeDecode(value) {
        try {
            return decodeURIComponent(value);
        } catch (error) {
            return value;
        }
    }

    /**
     * Same convention as viewer.shapez.io (raw query string = code, dots become colons),
     * plus support for ?code=, ?shape=, ?s= and hash forms.
     */
    function parseViewerLocation(search, hash) {
        var raw = "";
        var query = search || "";
        if (query.charAt(0) === "?") {
            query = query.slice(1);
        }
        if (query) {
            if (query.indexOf("=") !== -1) {
                var params = new URLSearchParams(query);
                raw = params.get("code") || params.get("shape") || params.get("s") || "";
                if (!raw) {
                    params.forEach(function (value, key) {
                        if (!raw && value === "") {
                            raw = key;
                        }
                    });
                }
            } else {
                raw = query;
            }
        }
        if (!raw && hash) {
            var hashText = hash.charAt(0) === "#" ? hash.slice(1) : hash;
            if (hashText.indexOf("=") !== -1) {
                var hashParams = new URLSearchParams(hashText);
                raw = hashParams.get("code") || hashParams.get("shape") || hashParams.get("s") || "";
            } else {
                raw = hashText;
            }
        }
        return normalizeCode(safeDecode(raw));
    }

    function findColor(code) {
        return COLORS_BY_CODE[code] || COLORS_BY_CODE.u;
    }

    function findShape(code) {
        return SHAPES_BY_CODE[code] || null;
    }

    function init(win) {
        var doc = win.document;
        var byId = function (id) {
            return doc.getElementById(id);
        };

        var ui = {
            modeGrid: byId("modeGrid"),
            modeClassic: byId("modeClassic"),
            codeInput: byId("codeInput"),
            codeStatus: byId("codeStatus"),
            gridEditor: byId("gridEditor"),
            classicEditor: byId("classicEditor"),
            gridColorPalette: byId("gridColorPalette"),
            classicColorPalette: byId("classicColorPalette"),
            shapePalette: byId("shapePalette"),
            gridCells: byId("gridCells"),
            fillGridBtn: byId("fillGridBtn"),
            clearGridBtn: byId("clearGridBtn"),
            layerTabs: byId("layerTabs"),
            addLayerBtn: byId("addLayerBtn"),
            removeLayerBtn: byId("removeLayerBtn"),
            quadrantGrid: byId("quadrantGrid"),
            examples: byId("examples"),
            randomBtn: byId("randomBtn"),
            copyBtn: byId("copyBtn"),
            copyLinkBtn: byId("copyLinkBtn"),
            downloadBtn: byId("downloadBtn"),
            previewStage: byId("previewStage"),
            previewCanvas: byId("previewCanvas"),
            formatBadge: byId("formatBadge"),
            detailBadge: byId("detailBadge"),
            lengthBadge: byId("lengthBadge"),
            previewCaption: byId("previewCaption"),
            legendColors: byId("legendColors"),
            toast: byId("toast"),
        };

        var state = {
            mode: "grid16",
            grid16: defaultGrid16Cells(),
            classic: createDefaultClassicLayers(),
            activeLayer: 0,
            brushColor: "u",
            brushShape: "R",
            code: DEFAULT_GRID16,
            valid: true,
        };

        var toastTimer = null;
        var paintingGrid = false;
        var lastPaintedCell = -1;

        function currentCode() {
            return state.mode === "grid16" ? encodeGrid16(state.grid16) : encodeClassic(state.classic);
        }

        function fillCount(layers) {
            var count = 0;
            layers.forEach(function (layer) {
                layer.forEach(function (quadrant) {
                    if (quadrant) {
                        ++count;
                    }
                });
            });
            return count;
        }

        function summaryMessage() {
            if (state.mode === "grid16") {
                return "已识别：RoS 16 格图形 · 16 个颜色码。";
            }
            return (
                "已识别：原版图形 · " +
                state.classic.length +
                " 层 · " +
                fillCount(state.classic) +
                " 个非空象限。"
            );
        }

        function setStatus(message, type) {
            ui.codeStatus.textContent = message;
            ui.codeStatus.classList.remove("is-valid", "is-error");
            if (type === "valid") {
                ui.codeStatus.classList.add("is-valid");
            } else if (type === "error") {
                ui.codeStatus.classList.add("is-error");
            }
        }

        function showToast(message) {
            ui.toast.textContent = message;
            ui.toast.classList.add("is-visible");
            win.clearTimeout(toastTimer);
            toastTimer = win.setTimeout(function () {
                ui.toast.classList.remove("is-visible");
            }, 2200);
        }

        function setActionState() {
            ui.copyBtn.disabled = !state.valid;
            ui.copyLinkBtn.disabled = !state.valid;
            ui.downloadBtn.disabled = !state.valid;
        }

        function setInvalid(errorMessage) {
            state.valid = false;
            ui.previewStage.classList.add("is-stale");
            setStatus(errorMessage, "error");
            setActionState();
        }

        function updateModeUi() {
            var grid = state.mode === "grid16";
            ui.modeGrid.classList.toggle("is-active", grid);
            ui.modeClassic.classList.toggle("is-active", !grid);
            ui.modeGrid.setAttribute("aria-selected", String(grid));
            ui.modeClassic.setAttribute("aria-selected", String(!grid));
            ui.gridEditor.hidden = !grid;
            ui.classicEditor.hidden = grid;
        }

        function updateBrushPalette() {
            Array.prototype.forEach.call(ui.gridColorPalette.querySelectorAll("[data-color]"), function (button) {
                var active = button.getAttribute("data-color") === state.brushColor;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
            Array.prototype.forEach.call(ui.classicColorPalette.querySelectorAll("[data-color]"), function (button) {
                var active = button.getAttribute("data-color") === state.brushColor;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
            Array.prototype.forEach.call(ui.shapePalette.querySelectorAll("[data-shape]"), function (button) {
                var active = button.getAttribute("data-shape") === state.brushShape;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
        }

        function buildPalettes() {
            ["gridColorPalette", "classicColorPalette"].forEach(function (key) {
                var container = ui[key];
                COLORS.forEach(function (color) {
                    var button = doc.createElement("button");
                    button.type = "button";
                    button.className = "palette-item";
                    button.setAttribute("data-color", color.code);
                    button.setAttribute("aria-label", color.name + " " + color.code);
                    button.setAttribute("aria-pressed", "false");
                    button.title = color.name + " · " + color.english + " (" + color.code + ")";

                    var swatch = doc.createElement("span");
                    swatch.className = "swatch";
                    swatch.style.setProperty("--swatch", color.hex);
                    var code = doc.createElement("span");
                    code.textContent = color.code;
                    button.appendChild(swatch);
                    button.appendChild(code);
                    container.appendChild(button);
                });
            });

            SHAPES.forEach(function (shape) {
                var button = doc.createElement("button");
                button.type = "button";
                button.className = "palette-item";
                button.setAttribute("data-shape", shape.code);
                button.setAttribute("aria-label", shape.name + " " + shape.code);
                button.setAttribute("aria-pressed", "false");
                button.title = shape.english + " (" + shape.code + ")";
                var code = doc.createElement("span");
                code.className = "shape-code";
                code.textContent = shape.code;
                var name = doc.createElement("span");
                name.className = "shape-name";
                name.textContent = shape.name;
                button.appendChild(code);
                button.appendChild(name);
                ui.shapePalette.appendChild(button);
            });

            var emptyButton = doc.createElement("button");
            emptyButton.type = "button";
            emptyButton.className = "palette-item";
            emptyButton.setAttribute("data-shape", "");
            emptyButton.setAttribute("aria-label", "空象限");
            emptyButton.setAttribute("aria-pressed", "false");
            emptyButton.title = "清空象限 (--)";
            var emptyCode = doc.createElement("span");
            emptyCode.className = "shape-code";
            emptyCode.textContent = "∅";
            var emptyName = doc.createElement("span");
            emptyName.className = "shape-name";
            emptyName.textContent = "空";
            emptyButton.appendChild(emptyCode);
            emptyButton.appendChild(emptyName);
            ui.shapePalette.appendChild(emptyButton);

            COLORS.forEach(function (color) {
                var item = doc.createElement("div");
                item.className = "legend-color";
                var swatch = doc.createElement("span");
                swatch.className = "swatch";
                swatch.style.setProperty("--swatch", color.hex);
                var code = doc.createElement("code");
                code.textContent = color.code;
                var label = doc.createElement("span");
                label.textContent = color.name + " · " + color.english;
                item.appendChild(swatch);
                item.appendChild(code);
                item.appendChild(label);
                ui.legendColors.appendChild(item);
            });
        }

        function buildGridCells() {
            for (var index = 0; index < 16; ++index) {
                var cell = doc.createElement("button");
                cell.type = "button";
                cell.className = "grid-cell";
                cell.setAttribute("data-cell", String(index));
                var code = doc.createElement("span");
                code.className = "cell-code";
                cell.appendChild(code);
                ui.gridCells.appendChild(cell);
            }
        }

        function updateGridCellElement(index) {
            var cell = ui.gridCells.querySelector('[data-cell="' + index + '"]');
            if (!cell) {
                return;
            }
            var color = findColor(state.grid16[index]);
            cell.style.setProperty("--cell-color", color.hex);
            cell.setAttribute("aria-label", "第 " + (Math.floor(index / 4) + 1) + " 行第 " + (index % 4 + 1) + " 列：" + color.name);
            cell.title = "第 " + (Math.floor(index / 4) + 1) + " 行第 " + (index % 4 + 1) + " 列 · " + color.name + " (" + color.code + ")";
            cell.firstChild.textContent = color.code;
        }

        function renderGridEditor() {
            for (var index = 0; index < 16; ++index) {
                updateGridCellElement(index);
            }
        }

        function renderClassicEditor() {
            state.activeLayer = Math.max(0, Math.min(state.activeLayer, state.classic.length - 1));
            ui.layerTabs.innerHTML = "";
            state.classic.forEach(function (_layer, layerIndex) {
                var button = doc.createElement("button");
                button.type = "button";
                button.className = "layer-tab";
                button.setAttribute("data-layer", String(layerIndex));
                button.setAttribute("role", "tab");
                button.setAttribute("aria-selected", String(layerIndex === state.activeLayer));
                button.classList.toggle("is-active", layerIndex === state.activeLayer);
                var suffix =
                    layerIndex === 0
                        ? " · 底层"
                        : layerIndex === state.classic.length - 1
                          ? " · 顶层"
                          : "";
                button.textContent = "第 " + (layerIndex + 1) + " 层" + suffix;
                ui.layerTabs.appendChild(button);
            });
            ui.addLayerBtn.disabled = state.classic.length >= 4;
            ui.removeLayerBtn.disabled = state.classic.length <= 1;

            ui.quadrantGrid.innerHTML = "";
            var layer = state.classic[state.activeLayer];
            // Display order is TL, TR, BL, BR while code order is TR, BR, BL, TL.
            var displayOrder = [3, 0, 2, 1];
            var quadrantLabels = ["左上", "右上", "左下", "右下"];
            displayOrder.forEach(function (quadrantIndex) {
                var quadrant = layer[quadrantIndex];
                var button = doc.createElement("button");
                button.type = "button";
                button.className = "quadrant" + (quadrant ? "" : " empty");
                button.setAttribute("data-quadrant", String(quadrantIndex));
                button.setAttribute("aria-label", quadrantLabels[quadrantIndex] + "象限");

                var label = doc.createElement("span");
                label.className = "quadrant-label";
                label.textContent = quadrantLabels[quadrantIndex];
                button.appendChild(label);

                var shapeText = doc.createElement("span");
                shapeText.className = "quadrant-shape";
                var desc = doc.createElement("span");
                desc.className = "quadrant-desc";

                if (quadrant) {
                    var color = findColor(quadrant.color);
                    var shape = findShape(quadrant.shape);
                    button.style.setProperty("--quad-color", color.hex);
                    shapeText.textContent = quadrant.shape;
                    desc.textContent = (shape ? shape.name : quadrant.shape) + " · " + color.name;
                    button.title =
                        quadrantLabels[quadrantIndex] +
                        "：" +
                        (shape ? shape.english : quadrant.shape) +
                        " + " +
                        color.english +
                        " (" +
                        quadrant.shape +
                        quadrant.color +
                        ")";
                } else {
                    shapeText.textContent = "—";
                    desc.textContent = "空 · --";
                    button.title = quadrantLabels[quadrantIndex] + "：空象限";
                }
                button.appendChild(shapeText);
                button.appendChild(desc);
                ui.quadrantGrid.appendChild(button);
            });
        }

        function renderMeta() {
            if (state.mode === "grid16") {
                ui.formatBadge.textContent = "RoS 16 格";
                ui.detailBadge.textContent = "4 × 4 · 16 个颜色格";
                ui.lengthBadge.textContent = state.code.length + " 字符";
                ui.previewCaption.textContent = "16 格均使用新 SubShape，颜色取自原版调色板。";
            } else {
                ui.formatBadge.textContent = "原版 · " + state.classic.length + " 层";
                ui.detailBadge.textContent = fillCount(state.classic) + " 个非空象限";
                ui.lengthBadge.textContent = state.code.length + " 字符";
                ui.previewCaption.textContent = "按原版规则渲染：从底层到顶层，象限顺序为右上 → 右下 → 左下 → 左上。";
            }
        }

        function prepareCanvas() {
            var canvas = ui.previewCanvas;
            var dpr = Math.min(win.devicePixelRatio || 1, 2);
            var pixelSize = Math.round(PREVIEW_SIZE * dpr);
            if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
                canvas.width = pixelSize;
                canvas.height = pixelSize;
            }
            var ctx = canvas.getContext("2d");
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            return ctx;
        }

        function drawPreviewBackground(ctx) {
            var gradient = ctx.createRadialGradient(205, 150, 30, 320, 320, 500);
            gradient.addColorStop(0, "#1b3049");
            gradient.addColorStop(0.5, "#0e1b2e");
            gradient.addColorStop(1, "#08111f");
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, PREVIEW_SIZE, PREVIEW_SIZE);

            ctx.save();
            ctx.strokeStyle = "rgba(148, 163, 184, 0.055)";
            ctx.lineWidth = 1;
            for (var i = 0; i <= PREVIEW_SIZE; i += 40) {
                ctx.beginPath();
                ctx.moveTo(i + 0.5, 0);
                ctx.lineTo(i + 0.5, PREVIEW_SIZE);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(0, i + 0.5);
                ctx.lineTo(PREVIEW_SIZE, i + 0.5);
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawGrid16Preview(ctx) {
            var coordinateSize = 25;
            var gridSize = 23;
            var cellSize = gridSize / 4;
            var cellInset = 0.26;
            var backdropSize = 24.4;
            var scale = 560 / coordinateSize;

            ctx.save();
            ctx.translate(PREVIEW_SIZE / 2, PREVIEW_SIZE / 2);
            ctx.scale(scale, scale);

            // Rounded-square substrate matching the RoS in-game drawing style.
            ctx.beginPath();
            if (typeof ctx.roundRect === "function") {
                ctx.roundRect(-backdropSize / 2, -backdropSize / 2, backdropSize, backdropSize, 4);
            } else {
                ctx.rect(-backdropSize / 2, -backdropSize / 2, backdropSize, backdropSize);
            }
            ctx.fillStyle = "rgba(148, 163, 184, 0.11)";
            ctx.fill();
            ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
            ctx.lineWidth = 0.14;
            ctx.stroke();

            ctx.strokeStyle = "#07101c";
            ctx.lineWidth = Math.max(0.1, 0.75 * (cellSize / 10));
            for (var index = 0; index < 16; ++index) {
                var column = index % 4;
                var row = Math.floor(index / 4);
                var x = -gridSize / 2 + column * cellSize + cellInset;
                var y = -gridSize / 2 + row * cellSize + cellInset;
                var dims = cellSize - cellInset * 2;
                ctx.fillStyle = findColor(state.grid16[index]).hex;
                ctx.beginPath();
                ctx.rect(x, y, dims, dims);
                ctx.fill();
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawClassicPreview(ctx) {
            var quadrantSize = 10;
            var quadrantHalfSize = quadrantSize / 2;
            var scale = 548 / 23;
            var offsets = [
                { x: 1, y: -1 }, // top-right
                { x: 1, y: 1 }, // bottom-right
                { x: -1, y: 1 }, // bottom-left
                { x: -1, y: -1 }, // top-left
            ];

            ctx.save();
            ctx.translate(PREVIEW_SIZE / 2, PREVIEW_SIZE / 2);
            ctx.scale(scale, scale);

            ctx.beginPath();
            ctx.arc(0, 0, quadrantSize * 1.15, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(148, 163, 184, 0.11)";
            ctx.fill();
            ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
            ctx.lineWidth = 0.14;
            ctx.stroke();

            for (var layerIndex = 0; layerIndex < state.classic.length; ++layerIndex) {
                var layer = state.classic[layerIndex];
                var layerScale = Math.max(0.1, 0.9 - layerIndex * 0.22);
                var dims = quadrantSize * layerScale;
                for (var quadrantIndex = 0; quadrantIndex < 4; ++quadrantIndex) {
                    var quadrant = layer[quadrantIndex];
                    if (!quadrant) {
                        continue;
                    }
                    var offset = offsets[quadrantIndex];
                    ctx.save();
                    ctx.translate(
                        offset.x * quadrantHalfSize,
                        offset.y * quadrantHalfSize
                    );
                    ctx.rotate((quadrantIndex * Math.PI) / 2);
                    ctx.fillStyle = findColor(quadrant.color).hex;
                    ctx.strokeStyle = "#07101c";
                    ctx.lineWidth = 0.75;
                    ctx.lineJoin = "miter";
                    ctx.beginPath();

                    switch (quadrant.shape) {
                        case "R": {
                            ctx.rect(-quadrantHalfSize, quadrantHalfSize - dims, dims, dims);
                            break;
                        }
                        case "S": {
                            var originX = -quadrantHalfSize;
                            var originY = quadrantHalfSize - dims;
                            var moveInwards = dims * 0.4;
                            ctx.moveTo(originX, originY + moveInwards);
                            ctx.lineTo(originX + dims, originY);
                            ctx.lineTo(originX + dims - moveInwards, originY + dims);
                            ctx.lineTo(originX, originY + dims);
                            ctx.closePath();
                            break;
                        }
                        case "W": {
                            var wx = -quadrantHalfSize;
                            var wy = quadrantHalfSize - dims;
                            var inward = dims * 0.4;
                            ctx.moveTo(wx, wy + inward);
                            ctx.lineTo(wx + dims, wy);
                            ctx.lineTo(wx + dims, wy + dims);
                            ctx.lineTo(wx, wy + dims);
                            ctx.closePath();
                            break;
                        }
                        case "C": {
                            ctx.moveTo(-quadrantHalfSize, quadrantHalfSize);
                            ctx.arc(
                                -quadrantHalfSize,
                                quadrantHalfSize,
                                dims,
                                -Math.PI * 0.5,
                                0
                            );
                            ctx.closePath();
                            break;
                        }
                        default:
                            break;
                    }
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }
            }
            ctx.restore();
        }

        function renderPreview() {
            var ctx = prepareCanvas();
            drawPreviewBackground(ctx);
            if (state.mode === "grid16") {
                drawGrid16Preview(ctx);
            } else {
                drawClassicPreview(ctx);
            }
        }

        function refreshValidState(statusMessage, options) {
            var opts = options || {};
            state.valid = true;
            state.code = currentCode();
            ui.codeInput.value = state.code;
            ui.previewStage.classList.remove("is-stale");
            updateModeUi();
            updateBrushPalette();
            if (!opts.skipGridEditor) {
                renderGridEditor();
            }
            if (!opts.skipClassicEditor) {
                renderClassicEditor();
            }
            renderPreview();
            renderMeta();
            setActionState();
            setStatus(statusMessage || summaryMessage(), "valid");
        }

        function applyCode(raw, options) {
            var opts = options || {};
            var parsed = parseCode(raw);
            if (!parsed.ok) {
                setInvalid(parsed.error);
                return false;
            }
            state.mode = parsed.mode;
            state.activeLayer = Math.max(
                0,
                Math.min(state.activeLayer, (parsed.layers || state.classic).length - 1)
            );
            if (parsed.mode === "grid16") {
                state.grid16 = parsed.grid16.slice();
            } else {
                state.classic = cloneClassicLayers(parsed.layers);
            }
            state.code = parsed.code;
            if (!opts.fromInput) {
                ui.codeInput.value = parsed.code;
            }
            refreshValidState(summaryMessage());
            return true;
        }

        function commitEditorChange(message, options) {
            refreshValidState(message, options);
        }

        function paintGridCell(index) {
            if (index === lastPaintedCell) {
                return;
            }
            lastPaintedCell = index;
            if (state.grid16[index] === state.brushColor) {
                return;
            }
            state.grid16[index] = state.brushColor;
            updateGridCellElement(index);
            commitEditorChange("已修改颜色格并同步短码。", {
                skipGridEditor: true,
                skipClassicEditor: true,
            });
        }

        function addLayer() {
            if (state.classic.length >= 4) {
                showToast("原版图形最多支持 4 层。");
                return;
            }
            var shape = state.brushShape || "R";
            state.classic.push([
                { shape: shape, color: state.brushColor },
                null,
                null,
                null,
            ]);
            state.activeLayer = state.classic.length - 1;
            commitEditorChange("已添加图层并同步短码。");
        }

        function removeLayer() {
            if (state.classic.length <= 1) {
                showToast("原版图形至少需要保留 1 层。");
                return;
            }
            state.classic.splice(state.activeLayer, 1);
            state.activeLayer = Math.max(0, Math.min(state.activeLayer, state.classic.length - 1));
            commitEditorChange("已删除图层并同步短码。");
        }

        function applyQuadrant(quadrantIndex) {
            var layer = state.classic[state.activeLayer];
            var oldQuadrant = layer[quadrantIndex];
            layer[quadrantIndex] =
                state.brushShape === ""
                    ? null
                    : { shape: state.brushShape, color: state.brushColor };

            if (layer.every(function (quadrant) { return !quadrant; })) {
                if (state.classic.length > 1) {
                    state.classic.splice(state.activeLayer, 1);
                    state.activeLayer = Math.max(
                        0,
                        Math.min(state.activeLayer, state.classic.length - 1)
                    );
                } else {
                    layer[quadrantIndex] = oldQuadrant;
                    showToast("原版图形至少需要一个非空象限。");
                    return;
                }
            }
            commitEditorChange("已修改象限并同步短码。");
        }

        function switchMode(mode) {
            if (state.mode === mode) {
                return;
            }
            state.mode = mode;
            state.activeLayer = Math.max(
                0,
                Math.min(state.activeLayer, state.classic.length - 1)
            );
            refreshValidState();
        }

        function loadExample(code) {
            applyCode(code, { fromInput: false });
        }

        function copyWithFallback(text) {
            if (win.navigator.clipboard && win.isSecureContext) {
                return win.navigator.clipboard.writeText(text).then(
                    function () {
                        return true;
                    },
                    function () {
                        return legacyCopy(text);
                    }
                );
            }
            return Promise.resolve(legacyCopy(text));
        }

        function legacyCopy(text) {
            var helper = doc.createElement("textarea");
            helper.value = text;
            helper.setAttribute("readonly", "");
            helper.style.position = "fixed";
            helper.style.top = "-1000px";
            helper.style.opacity = "0";
            doc.body.appendChild(helper);
            helper.focus();
            helper.select();
            var success = false;
            try {
                success = doc.execCommand("copy");
            } catch (error) {
                success = false;
            }
            doc.body.removeChild(helper);
            ui.codeInput.focus();
            return success;
        }

        function downloadPng() {
            if (!state.valid) {
                return;
            }
            var filename =
                "shape-" +
                state.code.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") +
                ".png";
            var trigger = function (href) {
                var link = doc.createElement("a");
                link.href = href;
                link.download = filename;
                doc.body.appendChild(link);
                link.click();
                doc.body.removeChild(link);
            };
            if (ui.previewCanvas.toBlob) {
                ui.previewCanvas.toBlob(function (blob) {
                    if (!blob) {
                        showToast("PNG 导出失败。");
                        return;
                    }
                    var url = win.URL.createObjectURL(blob);
                    trigger(url);
                    win.setTimeout(function () {
                        win.URL.revokeObjectURL(url);
                    }, 1500);
                    showToast("PNG 已开始下载。");
                }, "image/png");
            } else {
                trigger(ui.previewCanvas.toDataURL("image/png"));
                showToast("PNG 已开始下载。");
            }
        }

        function bindEvents() {
            ui.modeGrid.addEventListener("click", function () {
                switchMode("grid16");
            });
            ui.modeClassic.addEventListener("click", function () {
                switchMode("classic");
            });

            ui.codeInput.addEventListener("input", function () {
                var value = ui.codeInput.value;
                var parsed = parseCode(value);
                if (!parsed.ok) {
                    setInvalid(parsed.error);
                    return;
                }
                applyCode(value, { fromInput: true });
            });
            ui.codeInput.addEventListener("blur", function () {
                if (state.valid) {
                    ui.codeInput.value = state.code;
                }
            });

            function bindColorPalette(container) {
                container.addEventListener("click", function (event) {
                    var button = event.target.closest("[data-color]");
                    if (!button) {
                        return;
                    }
                    state.brushColor = button.getAttribute("data-color");
                    updateBrushPalette();
                });
            }
            bindColorPalette(ui.gridColorPalette);
            bindColorPalette(ui.classicColorPalette);

            ui.shapePalette.addEventListener("click", function (event) {
                var button = event.target.closest("[data-shape]");
                if (!button) {
                    return;
                }
                state.brushShape = button.getAttribute("data-shape");
                updateBrushPalette();
            });

            ui.fillGridBtn.addEventListener("click", function () {
                state.grid16 = new Array(16).fill(state.brushColor);
                commitEditorChange("已用当前颜色填满 16 格。");
            });
            ui.clearGridBtn.addEventListener("click", function () {
                state.grid16 = new Array(16).fill("u");
                commitEditorChange("已将 16 格全部设为无色。");
            });

            ui.gridCells.addEventListener("pointerdown", function (event) {
                var cell = event.target.closest(".grid-cell");
                if (!cell) {
                    return;
                }
                event.preventDefault();
                paintingGrid = true;
                lastPaintedCell = -1;
                // Capture the pointer so touch drags keep delivering pointermove
                // events even after the finger leaves the starting cell.
                if (ui.gridCells.setPointerCapture && event.pointerId !== undefined) {
                    try {
                        ui.gridCells.setPointerCapture(event.pointerId);
                    } catch (error) {
                        // Capture is best-effort; pointerover still handles mouse drags.
                    }
                }
                paintGridCell(Number(cell.getAttribute("data-cell")));
            });
            ui.gridCells.addEventListener("pointermove", function (event) {
                if (!paintingGrid) {
                    return;
                }
                var hit = doc.elementFromPoint(event.clientX, event.clientY);
                var cell = hit && hit.closest ? hit.closest(".grid-cell") : null;
                if (cell && ui.gridCells.contains(cell)) {
                    paintGridCell(Number(cell.getAttribute("data-cell")));
                }
            });
            ui.gridCells.addEventListener("pointerover", function (event) {
                if (!paintingGrid) {
                    return;
                }
                var cell = event.target.closest(".grid-cell");
                if (cell) {
                    paintGridCell(Number(cell.getAttribute("data-cell")));
                }
            });
            ["pointerup", "pointercancel"].forEach(function (eventName) {
                win.addEventListener(eventName, function () {
                    paintingGrid = false;
                    lastPaintedCell = -1;
                });
            });
            // Allow Enter / Space to paint the focused cell as well.
            ui.gridCells.addEventListener("click", function (event) {
                var cell = event.target.closest(".grid-cell");
                if (!cell || event.detail !== 0) {
                    return;
                }
                lastPaintedCell = -1;
                paintGridCell(Number(cell.getAttribute("data-cell")));
            });

            ui.layerTabs.addEventListener("click", function (event) {
                var button = event.target.closest("[data-layer]");
                if (!button) {
                    return;
                }
                state.activeLayer = Number(button.getAttribute("data-layer"));
                renderClassicEditor();
                updateBrushPalette();
            });
            ui.addLayerBtn.addEventListener("click", addLayer);
            ui.removeLayerBtn.addEventListener("click", removeLayer);
            ui.quadrantGrid.addEventListener("click", function (event) {
                var button = event.target.closest("[data-quadrant]");
                if (!button) {
                    return;
                }
                applyQuadrant(Number(button.getAttribute("data-quadrant")));
            });

            ui.examples.addEventListener("click", function (event) {
                var button = event.target.closest("[data-example]");
                if (!button) {
                    return;
                }
                loadExample(button.getAttribute("data-example"));
            });

            ui.randomBtn.addEventListener("click", function () {
                if (state.mode === "grid16") {
                    state.grid16 = randomGrid16();
                } else {
                    state.classic = randomClassicLayers();
                    state.activeLayer = state.classic.length - 1;
                }
                commitEditorChange(
                    state.mode === "grid16"
                        ? "已生成随机 RoS 16 格图形。"
                        : "已生成随机原版图形。"
                );
                if (ui.randomBtn.animate) {
                    ui.randomBtn.animate(
                        [
                            { transform: "scale(0.97)" },
                            { transform: "scale(1.02)" },
                            { transform: "scale(1)" },
                        ],
                        { duration: 260, easing: "ease-out" }
                    );
                }
            });

            ui.copyBtn.addEventListener("click", function () {
                if (!state.valid) {
                    return;
                }
                copyWithFallback(state.code).then(function (success) {
                    showToast(success ? "短码已复制到剪贴板。" : "复制失败，请手动选择短码。");
                    if (!success) {
                        ui.codeInput.focus();
                        ui.codeInput.select();
                    }
                });
            });
            ui.copyLinkBtn.addEventListener("click", function () {
                if (!state.valid) {
                    return;
                }
                var url = new win.URL(win.location.href);
                url.search = "?code=" + encodeURIComponent(state.code.replace(/:/g, "."));
                url.hash = "";
                copyWithFallback(url.toString()).then(function (success) {
                    showToast(success ? "分享链接已复制。" : "复制失败，请手动复制地址栏链接。");
                });
            });
            ui.downloadBtn.addEventListener("click", downloadPng);

            var resizeTimer = null;
            win.addEventListener("resize", function () {
                win.clearTimeout(resizeTimer);
                resizeTimer = win.setTimeout(function () {
                    if (state.valid) {
                        renderPreview();
                    }
                }, 100);
            });
        }

        buildPalettes();
        buildGridCells();
        bindEvents();

        var initialRaw = parseViewerLocation(win.location.search, win.location.hash);
        ui.codeInput.value = initialRaw || DEFAULT_GRID16;

        // Always draw a default valid state first; an invalid URL parameter then
        // leaves this preview visible (dimmed) alongside the validation message.
        refreshValidState(summaryMessage());
        applyCode(initialRaw || DEFAULT_GRID16, { fromInput: false });
    }

    return {
        COLORS: COLORS,
        SHAPES: SHAPES,
        COLORS_BY_CODE: COLORS_BY_CODE,
        SHAPES_BY_CODE: SHAPES_BY_CODE,
        parseCode: parseCode,
        encodeGrid16: encodeGrid16,
        encodeClassic: encodeClassic,
        randomGrid16: randomGrid16,
        randomClassicLayers: randomClassicLayers,
        parseViewerLocation: parseViewerLocation,
        createDefaultClassicLayers: createDefaultClassicLayers,
        defaultGrid16Cells: defaultGrid16Cells,
        init: init,
    };
});
