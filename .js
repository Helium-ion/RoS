// @ts-nocheck

const METADATA = {
    website: "占位符",
    author: "硝酸饮料",
    name: "RoS",
    version: "1.0",
    id: "RoS",
    description: "为游戏增加独特的图形与制做流程，与 DeepSeek-V4.1-Flash 共同完成。",
    minimumGameVersion: ">=1.5.0"
};

// 占位符="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAAFiUAABYlAUlSJPAAAAGHaVRYdFhNTDpjb20uYWRvYmUueG1wAAAAAAA8P3hwYWNrZXQgYmVnaW49J++7vycgaWQ9J1c1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCc/Pg0KPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyI+PHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0idXVpZDpmYWY1YmRkNS1iYTNkLTExZGEtYWQzMS1kMzNkNzUxODJmMWIiIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIj48dGlmZjpPcmllbnRhdGlvbj4xPC90aWZmOk9yaWVudGF0aW9uPjwvcmRmOkRlc2NyaXB0aW9uPjwvcmRmOlJERj48L3g6eG1wbWV0YT4NCjw/eHBhY2tldCBlbmQ9J3cnPz4slJgLAAAAnUlEQVRYR+3XwQ6AIAwD0OmPN/tyPWGQDLYx1JisxxLtC57cABz0Yfa2eDsJ+D+AmdvKlRAgOk6zAGa+jUcgbkBvrNdrcQHKCID2iGgSYQaMxgFcvRdhAozG62jnUlSAdbyO5xaGgJlx76foAmbGSzzPiIDIeAkA0y2IAAqO19EQImDVuOU9ImBlNMTjAC0JSEACEvA5YMuf07Z4OycSEzzAP9yxugAAAABJRU5ErkJggg==";

// ============================================================================
// 以下为新增代码：4×4 单层图形
//
// 数据约定：
//   * 新图形只有一个 layer，该 layer 恰好有 16 个象限（quadrant）。
//   * layer 内按“行优先、从上到下、从左到右”存放，下标 = row * 4 + column。
//   * 16 个象限的 subShape 都固定为新注册的 square16；颜色各自独立。
//   * 图形短码只写 16 个小写颜色码，不写形状码，例如：
//         "uuuuuuuuuuuuuuuu"（16 个无色）
//         "rgbypcwuuuuuuuuu"（前两行从左到右、从上到下依次为红、绿、蓝、黄、紫、青、白、无色）
//     注意：这是新图形专用的短码格式，不是原版 4 象限的“形状码+颜色码”格式。
//
// 已接入的流程：
//   * Mod.init() 时注册独立的新 SubShape，并在同一时机接管短码解析、校验、哈希和绘制。
//   * 图形可正常作为 ShapeItem 生成、缓存、存档、在传送带/图标/图形查看器中显示。
//   * 电路层（wires layer）：恒定信号的文本输入、线网上的图形信号显示、比较器/
//     布尔逻辑门/晶体管/传送带读取器等沿用原版 ShapeItem 机制，因此自动可用；
//     图形分析器读取新图形时做了专门适配，返回右上角小格的颜色和“16 格全无色”的图形。
//
// 按本次要求没有编写、也没有适配的部分：
//   * 原版机器操作：切割、旋转、堆叠、上色、混色、采矿、机器配方等。
//   * 模拟处理器（virtual_processor）的各种图形运算变体。
//   * 新图形的地图自然生成、解锁/升级/关卡目标入口。地图权重显式设为 0，新图形不会
//     被原版“生成 4 象限原版图形”的逻辑选到，避免产生不完整的混合图形。
//   * 原版 cloneRotateCW / cloneRotateCCW / cloneRotate180 / cloneFilteredByQuadrants /
//     cloneAndStackWith / cloneAndPaintWith / cloneAndPaintWith4Colors 仍只认识原版的
//     4 象限布局。以后若要支持上述机器，需要连同 ShapeDefinitionManager 中对应的
//     shapeAction* 一起重写这些方法；在此之前不要把新图形送进这些机器或模拟处理器，
//     否则可能得到不完整或无效的图形。这是本次明确排除的范围。
//
// 在其它代码中使用时：
//   * 从短码取图形：shapez.ShapeDefinition.fromShortKey("uuuuuuuuuuuuuuuu")
//     或 root.shapeDefinitionMgr.getShapeItemFromShortKey("uuuuuuuuuuuuuuuu")。
//   * 恒定信号/图形标签等文本输入框可直接输入 16 位颜色短码。
//   * 颜色的含义与 enumColors / enumColorToShortcode 完全一致，没有注册新颜色或新 Item。
// ============================================================================

const ROS_GRID16_SUBSHAPE_ID = "square16";
// 这个单字符短码只作为新 SubShape 在原版注册表内的标识，不出现在新图形的短码中。
const ROS_GRID16_SUBSHAPE_SHORTCODE = "G";
const ROS_GRID16_COLUMNS = 4;
const ROS_GRID16_ROWS = 4;
const ROS_GRID16_QUADRANT_COUNT = ROS_GRID16_COLUMNS * ROS_GRID16_ROWS;
const ROS_GRID16_UNCOLORED_SHORT_KEY = "u".repeat(ROS_GRID16_QUADRANT_COUNT);

/**
 * 判断文本是不是新图形的 16 位颜色短码。
 * 这里只接受 16 个颜色码；不接受空位、形状码、冒号分隔的多层写法，因为新图形仅一层。
 * @param {*} key
 * @returns {boolean}
 */
function rosGrid16IsShortKey(key) {
    if (
        typeof key !== "string" ||
        key.length !== ROS_GRID16_QUADRANT_COUNT ||
        key.indexOf(":") !== -1
    ) {
        return false;
    }
    for (let index = 0; index < key.length; ++index) {
        if (!shapez.enumShortcodeToColor[key[index]]) {
            return false;
        }
    }
    return true;
}

/**
 * 判断一个 ShapeDefinition 是否为新图形：仅一层、16 个象限、全部是 square16。
 * 注意：不能用 layers[0].length === 4 之类的原版假设来判断新图形。
 * @param {*} definition
 * @returns {boolean}
 */
function rosGrid16IsDefinition(definition) {
    if (
        !definition ||
        !Array.isArray(definition.layers) ||
        definition.layers.length !== 1 ||
        !Array.isArray(definition.layers[0]) ||
        definition.layers[0].length !== ROS_GRID16_QUADRANT_COUNT
    ) {
        return false;
    }
    for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
        const item = definition.layers[0][index];
        if (
            !item ||
            item.subShape !== ROS_GRID16_SUBSHAPE_ID ||
            !shapez.enumColorToShortcode[item.color]
        ) {
            return false;
        }
    }
    return true;
}

/**
 * 由已经校验过的 16 位颜色短码构造新图形定义。
 * 保存短码到 cachedHash，避免重新计算；cachedHash 的内容与 getHash() 的行优先顺序一致。
 * @param {string} key
 * @returns {shapez.ShapeDefinition}
 */
function rosGrid16CreateDefinition(key) {
    const layer = new Array(ROS_GRID16_QUADRANT_COUNT);
    for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
        layer[index] = {
            subShape: ROS_GRID16_SUBSHAPE_ID,
            color: shapez.enumShortcodeToColor[key[index]],
        };
    }
    const definition = new shapez.ShapeDefinition({ layers: [layer] });
    definition.cachedHash = key;
    return definition;
}

/**
 * 仅服务于新图形的绘制函数。
 * 原版 ShapeDefinition.internalGenerateShapeBuffer 固定按 4 个象限、每个象限旋转 90° 绘制，
 * 无法直接画出 4×4 网格，所以这里完整接管新图形的离屏绘制。
 *
 * 坐标说明：原版缩放基于 23 个局部单位、主体宽 20；这里基于 25 个单位、网格边长 23，
 * 因此新图形整体比原版 2×2 图形稍大，且 4×4 的每个小格仍清晰可见。
 * 每个小格就是原版 R 子形状所使用的那种带描边实心方块；只绘制一层。
 * @param {shapez.ShapeDefinition} definition
 * @param {*} canvas 未直接使用，保持与原版方法相同的参数形态
 * @param {CanvasRenderingContext2D} context
 * @param {number} w
 * @param {number} h
 * @param {number} dpi
 */
function rosGrid16Draw(definition, canvas, context, w, h, dpi) {
    const coordinateSize = 25;
    const gridSize = 23;
    const cellSize = gridSize / ROS_GRID16_COLUMNS;
    // const cellInset = 0.26;
    const cellInset = 0.26;
    // const backdropSize = 24.4;
    const backdropSize = 24.4;
    const layer = definition.layers[0];

    context.save();
    context.translate((w * dpi) / 2, (h * dpi) / 2);
    context.scale((dpi * w) / coordinateSize, (dpi * h) / coordinateSize);

    // 新图形是方形，用一个接近方形的圆角底板代替原版的圆形底板，颜色仍取自当前主题。
    context.fillStyle = shapez.THEME.items.circleBackground;
    // if (typeof context.beginRoundedRect === "function") {
    //     context.beginRoundedRect(
    //         -backdropSize / 2,
    //         -backdropSize / 2,
    //         backdropSize,
    //         backdropSize,
    //         4.0
    //     );
    // } else {
    //     // 极旧的运行环境或测试桩可能没有 draw_utils 的 polyfill，退回普通方形底板。
        context.beginPath();
        // 方的比较好看
        context.rect(-backdropSize / 2, -backdropSize / 2, backdropSize, backdropSize);
    // }
    context.fill();

    context.strokeStyle = shapez.THEME.items.outline;
    // 描边随小格缩小，使每格看起来仍像原版带描边的 R；颜色不改动主题色。
    context.lineWidth = Math.max(0.1, (shapez.THEME.items.outlineWidth || 0.75) * (cellSize / 10));

    for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
        const item = layer[index];
        if (!item) {
            continue;
        }
        const column = index % ROS_GRID16_COLUMNS;
        const row = Math.floor(index / ROS_GRID16_COLUMNS);
        const x = -gridSize / 2 + column * cellSize + cellInset;
        const y = -gridSize / 2 + row * cellSize + cellInset;
        const dims = cellSize - cellInset * 2;

        context.fillStyle = shapez.enumColorsToHexCode[item.color];
        context.beginPath();
        context.rect(x, y, dims, dims);
        context.fill();
        context.stroke();
    }
    context.restore();
}

/**
 * ShapeDefinition 的静态方法扩展。
 * - 只把“16 位纯颜色短码”分派给新图形逻辑，其它短码继续交给原版，避免破坏原版图形。
 * - 16 位文本或长度为 16 的层都只属于新图形，没有原版兼容问题。
 */
const ROS_GRID16_STATIC_EXTENSION = {
    ShapeDefinition: ({ $old }) => ({
        /**
         * @param {string} key
         * @returns {shapez.ShapeDefinition}
         */
        fromShortKey(key) {
            if (
                typeof key === "string" &&
                key.length === ROS_GRID16_QUADRANT_COUNT &&
                key.indexOf(":") === -1
            ) {
                if (!rosGrid16IsShortKey(key)) {
                    throw new Error("Invalid 4x4 shape short key: " + key);
                }
                return rosGrid16CreateDefinition(key);
            }
            return $old.fromShortKey.call(this, key);
        },

        /**
         * @param {string} key
         * @returns {boolean}
         */
        isValidShortKey(key) {
            if (rosGrid16IsShortKey(key)) {
                return true;
            }
            return $old.isValidShortKey.call(this, key);
        },

        /**
         * INTERNAL
         * @param {string} key
         * @returns {boolean}
         */
        isValidShortKeyInternal(key) {
            if (
                typeof key === "string" &&
                key.length === ROS_GRID16_QUADRANT_COUNT &&
                key.indexOf(":") === -1
            ) {
                return rosGrid16IsShortKey(key);
            }
            return $old.isValidShortKeyInternal.call(this, key);
        },
    }),
};

/**
 * ShapeDefinition 的实例方法扩展。
 * 新图形的哈希就是 16 位颜色短码；因此同一个键经过 fromShortKey -> getHash 会保持原样，
 * ShapeItem 的 equals/serialize、线网信号保存和缓存也都能以该哈希正确区分新图形。
 */
const ROS_GRID16_CLASS_EXTENSION = {
    ShapeDefinition: ({ $old }) => ({
        /**
         * @returns {string}
         */
        getHash() {
            if (!rosGrid16IsDefinition(this)) {
                return $old.getHash.call(this);
            }
            if (this.cachedHash) {
                return this.cachedHash;
            }

            let id = "";
            for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
                id += shapez.enumColorToShortcode[this.layers[0][index].color];
            }
            this.cachedHash = id;
            return id;
        },

        /**
         * @param {*} canvas
         * @param {CanvasRenderingContext2D} context
         * @param {number} w
         * @param {number} h
         * @param {number} dpi
         */
        internalGenerateShapeBuffer(canvas, context, w, h, dpi) {
            if (!rosGrid16IsDefinition(this)) {
                return $old.internalGenerateShapeBuffer.call(this, canvas, context, w, h, dpi);
            }
            return rosGrid16Draw(this, canvas, context, w, h, dpi);
        },
    }),
};

/**
 * 电路层信号支持：图形分析器（MetaAnalyzerBuilding / LogicGateSystem.compute_ANALYZE）。
 *
 * 新图形不是原版 4 象限数据；如果直接走原版 compute_ANALYZE，会把某个小格子的
 * square16 复制成 4 象限的混合图形。这里改为返回：
 *   [右上角小格的颜色, 16 个小格全为无色且 subShape 仍为 square16 的新图形]。
 * 取右上角小格（行优先 index = 3）是为了延续原版颜色分析器读取“右上象限”的颜色语义。
 *
 * 没有重写 compute_ROTATE / compute_CUT / compute_UNSTACK / compute_STACKER /
 * compute_PAINTER：它们只供模拟处理器使用，按要求不在本次范围内。
 * 比较器、布尔门、晶体管、恒定信号与传送带读取器都直接比较/传递 BaseItem，
 * 在短码解析和绘制接通后自然支持本图形。
 */
const ROS_GRID16_LOGIC_GATE_EXTENSION = ({ $old }) => ({
    compute_ANALYZE(parameters) {
        const item = parameters[0];
        if (!item || item.getItemType() !== "shape" || !rosGrid16IsDefinition(item.definition)) {
            return $old.compute_ANALYZE.call(this, parameters);
        }

        const topRightCell = item.definition.layers[0][3];
        if (!topRightCell) {
            return [null, null];
        }
        return [
            shapez.COLOR_ITEM_SINGLETONS[topRightCell.color],
            this.root.shapeDefinitionMgr.getShapeItemFromShortKey(
                ROS_GRID16_UNCOLORED_SHORT_KEY
            ),
        ];
    },
});

/**
 * 图形查看器（HUDShapeViewer）的 16 格标签布局。
 * 原版固定渲染 4 个 .quad 颜色标签；对新图形只显示整体画布会缺失颜色信息，
 * 而继续用 4 象限标签会把前 4 个颜色标在错误位置。因此这里为新图形提供 4×4 的
 * 单字符颜色码覆盖层（悬停 title 显示本地化颜色名），原版图形仍走旧实现。
 */
const ROS_GRID16_SHAPE_VIEWER_EXTENSION = ({ $old }) => ({
    renderForShape(definition) {
        if (!rosGrid16IsDefinition(definition)) {
            return $old.renderForShape.call(this, definition);
        }

        this.visible = true;
        this.root.app.inputMgr.makeSureAttachedAndOnTop(this.inputReciever);
        shapez.removeAllChildren(this.renderArea);
        this.currentShapeKey = definition.getHash();
        this.contentDiv.setAttribute("data-layers", "1");

        const layerElem = shapez.makeDiv(this.renderArea, null, ["layer", "rosGrid16Layer"]);
        layerElem.appendChild(definition.generateAsCanvas(160));

        const labelsElem = shapez.makeDiv(layerElem, null, ["rosGrid16Labels"]);
        Object.assign(labelsElem.style, {
            position: "absolute",
            left: "50%",
            top: "50%",
            width: "calc(46px * var(--ui-scale, 1))",
            height: "calc(46px * var(--ui-scale, 1))",
            transform: "translate(-50%, -50%)",
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gridTemplateRows: "repeat(4, 1fr)",
            pointerEvents: "none",
        });

        const layer = definition.layers[0];
        for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
            const item = layer[index];
            const cellElem = shapez.makeDiv(labelsElem, null, ["rosGrid16Label"]);
            Object.assign(cellElem.style, {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "rgba(0, 0, 0, 0.78)",
                fontWeight: "bold",
                fontSize: "calc(5px * var(--ui-scale, 1))",
                lineHeight: "1",
                textShadow: "0 0 1px rgba(255, 255, 255, 0.55)",
            });
            if (item) {
                cellElem.textContent = shapez.enumColorToShortcode[item.color];
                cellElem.title = (shapez.T.ingame.colors[item.color] || item.color) + "";
            } else {
                cellElem.textContent = "-";
            }
        }
    },
});

class Mod extends shapez.Mod {
    init() {
        this.modInterface.registerSubShapeType({
            id: ROS_GRID16_SUBSHAPE_ID,
            shortCode: ROS_GRID16_SUBSHAPE_SHORTCODE,
            // 不参与地图自然生成。原版地图生成只认识 4 象限图形，权重必须为 0，
            // 否则会用 square16 作为普通象限拼出本不存在的原版图形。
            weightComputation: () => 0,
            // 这是给原版“按象限调用”的备用绘制器：如果 square16 意外出现在原版 4 象限
            // 上下文中，仍能按 R 的样子画一个方块（主路径绘制见 rosGrid16Draw）。
            draw: ({ context, quadrantSize, layerScale }) => {
                const dims = quadrantSize * layerScale;
                const quadrantHalfSize = quadrantSize / 2;
                context.beginPath();
                context.rect(-quadrantHalfSize, quadrantHalfSize - dims, dims, dims);
                context.fill();
                context.stroke();
            },
        });

        // 静态方法与实例方法必须分别通过 extendObject / extendClass 修改。
        this.modInterface.extendObject(
            shapez.ShapeDefinition,
            ROS_GRID16_STATIC_EXTENSION.ShapeDefinition
        );
        this.modInterface.extendClass(
            shapez.ShapeDefinition,
            ROS_GRID16_CLASS_EXTENSION.ShapeDefinition
        );
    }
}

// ============================================================================
// 以下为新增代码：三种 4×4 图形机器及其电路层模拟版本
//
// 一、方向约定（只对新图形有效）
//   * 所有机器方向都取自实体实际保存的 StaticMapEntity.rotation，再通过
//     localDirectionToWorld 换算到世界方向；处理函数完全不读取 rotationVariant。
//     这样把机器放进蓝图后再旋转/放出时，方向仍然以实际建筑旋转为准。
//   * “机器方向”对循环移位器/模拟循环移位器指本地方向 top（输出口所在边）。
//     旋转 0° = 上，90° = 右，180° = 下，270° = 左。
//   * 循环移位是“内容沿机器方向移动一格并首尾相接”：
//       向上：新 row0 ← 旧 row1，新 row3 ← 旧 row0（示例 rrrruuuu... → uuuu...rrrr）。
//       向右：新 col1 ← 旧 col0，新 col0 ← 旧 col3；向下/向左同理。
//   * 行列上色器的行/列由“颜色入口所在方向”决定：上=第 0 行，下=第 3 行，
//     左=第 0 列，右=第 3 列。双面上色器同时处理该方向的首尾两行/列。
//     实体上色器读取 ItemAcceptor 中 filter==="color" 的本地槽位方向；模拟上色器读取
//     逻辑输入中第二个 acceptor（颜色）的引脚方向，因此旋转后也会跟着转。
//
// 二、注册内容
//   * 实体机器（regular 层）：
//       - 循环移位器 cyclic_shifter（1×1，形状输入在下、输出在上，占位符精灵）
//       - 行列上色器 row_painter（2×1，参考原版上色器；提供 mirrored 和 double 变体）
//         · default/mirrored 的世界/蓝图/预览精灵直接复用原版 painter 精灵；
//         · double（双面上色器）使用占位符精灵。
//   * 模拟机器（wires 层，作为原版 MetaVirtualProcessorBuilding 的新变体）：
//       - cyclic_shifter（1×1，下方形状输入、上方输出，逻辑门类型 rosCyclicShifterLogic）
//       - row_painter（1×1，参考原版模拟上色器：下方形状输入、右方颜色输入、上方输出）
//     不提供模拟镜像版本，也不提供双面上色器的模拟版本（按要求）。
//     wires 层工具栏里的“模拟处理器”入口保留并复用，原本的五种模拟变体全部从
//     getAvailableVariants 中隐藏。
//   * 升级项（modifyUpgrades 信号注册）：
//       - cyclicShifter：只影响循环移位器的速度；
//       - rowPainting：同时影响行列上色器和双面上色器的速度。
//     cyclicShifter/rowPainting 的需求图形与每级 improvement 现由文件末尾的升级数组
//     统一提供（初始仍为 1 级占位，可直接增删数组项）。循环移位器基速度 1/4，
//     行列/双面上色器基速度 1/8，均乘以
//     globalConfig.beltSpeedItemsPerSecond 和对应升级的 upgradeImprovements。
//     模拟机器沿用原版逻辑门按 wires 层 tick 计算的节奏，不受实体机器升级影响。
//   * 升级列表 UI：只保留 belt、miner、cyclicShifter、rowPainting 四项；这四个的
//     需求与速度奖励现由升级数组覆盖，最大等级=数组长度。processors/painting 的数据
//     仍保留在 getUpgrades() 中，只在 HUDShop 中隐藏并移出可用升级计数。
//   * 工具栏隐藏：在 RegularGameMode.isBuildingExcluded 中隐藏原版 cutter、rotater、
//     stacker、painter；原版 MetaVirtualProcessorBuilding 的旧变体通过重写
//     getAvailableVariants 隐藏。过滤器、传送带、储物等非“操作图形”的建筑保留。
//
// 三、未指明的占位细节（留待精修）
//   * 两个新升级项的名称/描述、图标、价格仍可继续精修；所需图形与最大等级现由文件
//     末尾四个升级数组控制。
//   * 新建筑/模拟变体没有注册键位绑定（工具栏点击与蓝图可用）。
//   * 循环移位器/双面变体的教程提示图使用 占位符；行列上色器的教程图复用原版对应
//     教程图；行列上色器的主体/蓝图/预览精灵按要求复用原版精灵，模拟行列上色器
//     复用原版 virtual_processor-painter 的精灵与教程图。
//   * 占位符本身不含画好的端口图案，但机器/模拟变体的端口由组件槽位和 WiredPins
//     正常驱动；后续替换正式精灵时再精修外观。
//   * 所有处理函数只接受新的 16 格图形；传入原版图形时不产生输出（不写兼容逻辑）。
// ============================================================================
const ROS_PROCESSOR_CYCLIC_SHIFTER = "rosCyclicShifter";
const ROS_PROCESSOR_ROW_PAINTER = "rosRowPainter";
const ROS_PROCESSOR_DOUBLE_PAINTER = "rosRowPainterDouble";
const ROS_LOGIC_GATE_CYCLIC_SHIFTER = "rosCyclicShifterLogic";
const ROS_LOGIC_GATE_ROW_PAINTER = "rosRowPainterLogic";
const ROS_BUILDING_CYCLIC_SHIFTER = "cyclic_shifter";
const ROS_BUILDING_ROW_PAINTER = "row_painter";
const ROS_ROW_PAINTER_VARIANT_MIRRORED = "mirrored";
const ROS_ROW_PAINTER_VARIANT_DOUBLE = "double";
const ROS_VIRTUAL_CYCLIC_SHIFTER = "cyclic_shifter";
const ROS_VIRTUAL_ROW_PAINTER = "row_painter";
const ROS_UPGRADE_CYCLIC_SHIFTER = "cyclicShifter";
const ROS_UPGRADE_ROW_PAINTING = "rowPainting";
const ROS_BASE_SPEED_CYCLIC_SHIFTER = 1 / 4;
const ROS_BASE_SPEED_ROW_PAINTER = 1 / 8;
const ROS_VISIBLE_UPGRADE_IDS = ["belt", "miner", ROS_UPGRADE_CYCLIC_SHIFTER, ROS_UPGRADE_ROW_PAINTING];

/**
 * 读取机器本地方向 top 在世界中的方向。
 * 循环移位器/模拟循环移位器的本地上方就是输出侧，因此这就是机器方向。
 * @param {*} entity
 */
function rosGetMachineOutputDirection(entity) {
    const staticComp = entity.components.StaticMapEntity;
    return staticComp.localDirectionToWorld(shapez.enumDirection.top);
}
/**
 * 实体行列上色器的颜色入口方向。
 * 从实际 ItemAcceptor 槽位里找 filter==="color" 的槽位；它由 updateVariants 配置，
 * 再通过 StaticMapEntity 的真实旋转转到世界方向，不依赖 rotationVariant。
 * @param {*} entity
 */
function rosGetPhysicalPainterColorDirection(entity) {
    const staticComp = entity.components.StaticMapEntity;
    const acceptorComp = entity.components.ItemAcceptor;
    if (acceptorComp && acceptorComp.slots) {
        for (let index = 0; index < acceptorComp.slots.length; ++index) {
            const slot = acceptorComp.slots[index];
            if (slot.filter === "color") {
                return staticComp.localDirectionToWorld(slot.direction);
            }
        }
    }
    // 只有实体结构异常时才会走到这里；按默认朝上的颜色口兜底。
    return staticComp.localDirectionToWorld(shapez.enumDirection.top);
}
/**
 * 模拟行列上色器的颜色入口方向。
 * 物理模拟上色器的引脚：slot0 输出、slot1 下方形状输入、slot2 右方颜色输入。
 * LogicGateSystem 按 acceptor 顺序传参，因此第二个 acceptor 就是颜色引脚。
 * @param {*} entity
 */
function rosGetVirtualPainterColorDirection(entity) {
    const staticComp = entity.components.StaticMapEntity;
    const pinsComp = entity.components.WiredPins;
    if (pinsComp && pinsComp.slots) {
        const acceptorSlots = pinsComp.slots.filter(
            slot => slot.type === shapez.enumPinSlotType.logicalAcceptor
        );
        const colorSlot = acceptorSlots[1];
        if (colorSlot) {
            return staticComp.localDirectionToWorld(colorSlot.direction);
        }
    }
    // 默认结构：颜色引脚在本地方向 right。
    return staticComp.localDirectionToWorld(shapez.enumDirection.right);
}
/**
 * 将一个 16 格新图形按方向做整行/整列循环移位（内容沿 direction 移动一格）。
 * @param {Array<string>} colors 行优先的 16 个颜色名
 * @param {string} direction enumDirection
 * @returns {Array<string>}
 */
function rosCyclicShiftColors(colors, direction) {
    const shifted = new Array(ROS_GRID16_QUADRANT_COUNT);
    for (let row = 0; row < ROS_GRID16_ROWS; ++row) {
        for (let column = 0; column < ROS_GRID16_COLUMNS; ++column) {
            let sourceRow = row;
            let sourceColumn = column;
            switch (direction) {
                case shapez.enumDirection.top: {
                    // 内容向上：新行 r 来自旧行 r+1（r=3 时取旧行 0）
                    sourceRow = (row + 1) % ROS_GRID16_ROWS;
                    break;
                }
                case shapez.enumDirection.right: {
                    // 内容向右：新列 c 来自旧列 c-1（c=0 时取旧列 3）
                    sourceColumn = (column + ROS_GRID16_COLUMNS - 1) % ROS_GRID16_COLUMNS;
                    break;
                }
                case shapez.enumDirection.bottom: {
                    sourceRow = (row + ROS_GRID16_ROWS - 1) % ROS_GRID16_ROWS;
                    break;
                }
                case shapez.enumDirection.left: {
                    sourceColumn = (column + 1) % ROS_GRID16_COLUMNS;
                    break;
                }
                default: {
                    throw new Error("Invalid RoS grid16 shift direction: " + direction);
                }
            }
            shifted[row * ROS_GRID16_COLUMNS + column] =
                colors[sourceRow * ROS_GRID16_COLUMNS + sourceColumn];
        }
    }
    return shifted;
}
/**
 * 按颜色入口方向给一整行/整列（或双面变体的首尾两行/两列）上色。
 * 返回新数组，不修改输入定义。
 * @param {Array<string>} colors
 * @param {string} direction enumDirection（颜色入口的世界方向）
 * @param {string} color enumColors
 * @param {boolean} doubleFace
 * @returns {Array<string>}
 */
function rosPaintLineColors(colors, direction, color, doubleFace) {
    if (
        direction !== shapez.enumDirection.top &&
        direction !== shapez.enumDirection.right &&
        direction !== shapez.enumDirection.bottom &&
        direction !== shapez.enumDirection.left
    ) {
        throw new Error("Invalid RoS grid16 paint direction: " + direction);
    }
    if (!shapez.enumColors[color]) {
        throw new Error("Invalid RoS grid16 paint color: " + color);
    }
    const painted = colors.slice();
    const paintsRows =
        direction === shapez.enumDirection.top || direction === shapez.enumDirection.bottom;
    for (let row = 0; row < ROS_GRID16_ROWS; ++row) {
        for (let column = 0; column < ROS_GRID16_COLUMNS; ++column) {
            let shouldPaint;
            if (doubleFace) {
                shouldPaint = paintsRows
                    ? row === 0 || row === ROS_GRID16_ROWS - 1
                    : column === 0 || column === ROS_GRID16_COLUMNS - 1;
            } else if (direction === shapez.enumDirection.top) {
                shouldPaint = row === 0;
            } else if (direction === shapez.enumDirection.bottom) {
                shouldPaint = row === ROS_GRID16_ROWS - 1;
            } else if (direction === shapez.enumDirection.left) {
                shouldPaint = column === 0;
            } else {
                shouldPaint = column === ROS_GRID16_COLUMNS - 1;
            }
            if (shouldPaint) {
                painted[row * ROS_GRID16_COLUMNS + column] = color;
            }
        }
    }
    return painted;
}
/**
 * 将颜色数组打包成标准 ShapeItem。只接受行优先 16 个颜色名。
 * @param {*} root
 * @param {Array<string>} colors
 */
function rosGrid16ColorsToShapeItem(root, colors) {
    let key = "";
    for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
        key += shapez.enumColorToShortcode[colors[index]];
    }
    return root.shapeDefinitionMgr.getShapeItemFromShortKey(key);
}
/**
 * 实体“循环移位器”的处理器（由 ItemProcessorSystem 绑定为 this）。
 * @param {{entity: *, items: Map<number, *>, outItems: Array<*>}} payload
 */
function rosProcessCyclicShifter(payload) {
    const inputItem = payload.items.get(0);
    if (
        !inputItem ||
        inputItem.getItemType() !== "shape" ||
        !rosGrid16IsDefinition(inputItem.definition)
    ) {
        return;
    }
    const colors = inputItem.definition.layers[0].map(item => item.color);
    const direction = rosGetMachineOutputDirection(payload.entity);
    const shiftedColors = rosCyclicShiftColors(colors, direction);
    payload.outItems.push({
        item: rosGrid16ColorsToShapeItem(this.root, shiftedColors),
    });
}
/**
 * 实体行列/双面上色器共用的处理逻辑。
 * @param {*} processorSystem
 * @param {*} payload
 * @param {boolean} doubleFace
 */
function rosRunPhysicalRowPainter(processorSystem, payload, doubleFace) {
    const shapeItem = payload.items.get(0);
    const colorItem = payload.items.get(1);
    if (!shapeItem || !colorItem) {
        return;
    }
    if (shapeItem.getItemType() !== "shape" || colorItem.getItemType() !== "color") {
        return;
    }
    if (!rosGrid16IsDefinition(shapeItem.definition)) {
        return;
    }
    if (!shapez.enumColors[colorItem.color]) {
        return;
    }
    const inputColors = shapeItem.definition.layers[0].map(item => item.color);
    const colorDirection = rosGetPhysicalPainterColorDirection(payload.entity);
    const paintedColors = rosPaintLineColors(
        inputColors,
        colorDirection,
        colorItem.color,
        doubleFace
    );
    payload.outItems.push({
        item: rosGrid16ColorsToShapeItem(processorSystem.root, paintedColors),
    });
}
function rosProcessRowPainter(payload) {
    return rosRunPhysicalRowPainter(this, payload, false);
}
function rosProcessDoublePainter(payload) {
    return rosRunPhysicalRowPainter(this, payload, true);
}
/**
 * 模拟循环移位器的逻辑门运算：只对 16 格新图形生效。
 * @param {*} logicGateSystem
 * @param {Array<*>} parameters
 */
function rosComputeVirtualCyclicShifter(logicGateSystem, parameters) {
    const inputItem = parameters[0];
    if (
        !inputItem ||
        inputItem.getItemType() !== "shape" ||
        !rosGrid16IsDefinition(inputItem.definition)
    ) {
        return null;
    }
    const entity = logicGateSystem.rosCurrentEntity;
    const staticComp = entity && entity.components && entity.components.StaticMapEntity;
    const direction = staticComp
        ? staticComp.localDirectionToWorld(shapez.enumDirection.top)
        : shapez.enumDirection.top;
    const colors = inputItem.definition.layers[0].map(item => item.color);
    return rosGrid16ColorsToShapeItem(
        logicGateSystem.root,
        rosCyclicShiftColors(colors, direction)
    );
}
/**
 * 模拟行列上色器的逻辑门运算：参数顺序与原版虚拟上色器一致（shape, color）。
 * @param {*} logicGateSystem
 * @param {Array<*>} parameters
 */
function rosComputeVirtualRowPainter(logicGateSystem, parameters) {
    const shapeItem = parameters[0];
    const colorItem = parameters[1];
    if (!shapeItem || !colorItem) {
        return null;
    }
    if (shapeItem.getItemType() !== "shape" || colorItem.getItemType() !== "color") {
        return null;
    }
    if (!rosGrid16IsDefinition(shapeItem.definition)) {
        return null;
    }
    if (!shapez.enumColors[colorItem.color]) {
        return null;
    }
    const entity = logicGateSystem.rosCurrentEntity;
    const colorDirection = entity
        ? rosGetVirtualPainterColorDirection(entity)
        : shapez.enumDirection.right;
    const inputColors = shapeItem.definition.layers[0].map(item => item.color);
    const paintedColors = rosPaintLineColors(inputColors, colorDirection, colorItem.color, false);
    return rosGrid16ColorsToShapeItem(logicGateSystem.root, paintedColors);
}
/**
 * 让 LogicGateSystem 的 boundOperations 认识新增的逻辑门类型。
 * 原版在构造函数中只绑定内置类型，这里在首次 update / 首次进入 s5 阶段时补齐。
 * @param {*} logicGateSystem
 */
function rosEnsureLogicGateMachineBindings(logicGateSystem) {
    if (!logicGateSystem || !logicGateSystem.boundOperations) {
        return;
    }
    const ops = logicGateSystem.boundOperations;
    if (
        !ops[ROS_LOGIC_GATE_CYCLIC_SHIFTER] &&
        typeof logicGateSystem.compute_ROS_CYCLIC_SHIFTER === "function"
    ) {
        ops[ROS_LOGIC_GATE_CYCLIC_SHIFTER] = logicGateSystem.compute_ROS_CYCLIC_SHIFTER.bind(
            logicGateSystem
        );
    }
    if (
        !ops[ROS_LOGIC_GATE_ROW_PAINTER] &&
        typeof logicGateSystem.compute_ROS_ROW_PAINTER === "function"
    ) {
        ops[ROS_LOGIC_GATE_ROW_PAINTER] = logicGateSystem.compute_ROS_ROW_PAINTER.bind(
            logicGateSystem
        );
    }
}
/**
 * LogicGateSystem.update 的副本，仅额外在调用 boundOperations 前把当前实体挂到
 * this.rosCurrentEntity，让方向相关的模拟运算能读到真实的 StaticMapEntity.rotation。
 * 其余输入聚合、冲突处理、布尔门/颜色分析器/虚拟上色器等原版逻辑保持逐行一致。
 */
function rosMachineLogicGateUpdate() {
    rosEnsureLogicGateMachineBindings(this);
    for (let i = 0; i < this.allEntities.length; ++i) {
        const entity = this.allEntities[i];
        const logicComp = entity.components.LogicGate;
        const slotComp = entity.components.WiredPins;
        const slotValues = [];
        let anyConflict = false;
        for (let j = 0; j < slotComp.slots.length; ++j) {
            const slot = slotComp.slots[j];
            if (slot.type !== shapez.enumPinSlotType.logicalAcceptor) {
                continue;
            }
            const network = slot.linkedNetwork;
            if (network) {
                if (network.valueConflict) {
                    anyConflict = true;
                    break;
                }
                slotValues.push(network.currentValue);
            } else {
                slotValues.push(null);
            }
        }
        if (anyConflict) {
            for (let j = 0; j < slotComp.slots.length; ++j) {
                const slot = slotComp.slots[j];
                if (slot.type !== shapez.enumPinSlotType.logicalEjector) {
                    continue;
                }
                slot.value = null;
            }
            continue;
        }
        let result;
        this.rosCurrentEntity = entity;
        try {
            result = this.boundOperations[logicComp.type](slotValues);
        } finally {
            this.rosCurrentEntity = null;
        }
        if (Array.isArray(result)) {
            let resultIndex = 0;
            for (let j = 0; j < slotComp.slots.length; ++j) {
                const slot = slotComp.slots[j];
                if (slot.type !== shapez.enumPinSlotType.logicalEjector) {
                    continue;
                }
                slot.value = result[resultIndex++];
            }
        } else {
            // 与 LogicGateSystem 原版 update 相同的约束：N 个 acceptor + 1 个 ejector。
            assert(
                slotValues.length === slotComp.slots.length - 1,
                "Bad slot config, should have N acceptor slots and 1 ejector"
            );
            assert(
                slotComp.slots[0].type === shapez.enumPinSlotType.logicalEjector,
                "Slot 0 should be ejector"
            );
            slotComp.slots[0].value = result;
        }
    }
}
/**
 * 新循环移位器的实体建筑。1×1，输入在下、输出在上；方向由 StaticMapEntity.rotation
 * 决定，updateVariants 不维护任何 rotationVariant。
 */
class MetaCyclicShifterBuilding extends shapez.ModMetaBuilding {
    constructor() {
        super(ROS_BUILDING_CYCLIC_SHIFTER);
    }
    static getAllVariantCombinations() {
        return [
            {
                variant: shapez.defaultBuildingVariant,
                name: "Cyclic Shifter",
                description: "Cyclically shifts every row or column in the machine direction.",
                regularImageBase64: 实体移位器,
                blueprintImageBase64: 实体移位器蓝图,
                tutorialImageBase64: 实体移位器教程,
            },
        ];
    }
    getDimensions() {
        return new shapez.Vector(1, 1);
    }
    getSilhouetteColor() {
        return "#7dc6cd";
    }
    getIsUnlocked(root) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_CYCLIC_SHIFTER);
    }
    getAdditionalStatistics(root) {
        if (root.gameMode.throughputDoesNotMatter()) {
            return [];
        }
        const speed = root.hubGoals.getProcessorBaseSpeed(ROS_PROCESSOR_CYCLIC_SHIFTER);
        return [
            [shapez.T.ingame.buildingPlacement.infoTexts.speed, shapez.formatItemsPerSecond(speed)],
        ];
    }
    setupEntityComponents(entity) {
        entity.addComponent(
            new shapez.ItemAcceptorComponent({
                slots: [
                    {
                        pos: new shapez.Vector(0, 0),
                        direction: shapez.enumDirection.bottom,
                        filter: "shape",
                    },
                ],
            })
        );
        entity.addComponent(
            new shapez.ItemProcessorComponent({
                inputsPerCharge: 1,
                processorType: ROS_PROCESSOR_CYCLIC_SHIFTER,
            })
        );
        entity.addComponent(
            new shapez.ItemEjectorComponent({
                slots: [{ pos: new shapez.Vector(0, 0), direction: shapez.enumDirection.top }],
            })
        );
    }
}
/**
 * 行/列上色器 + 双面上色器。形状从左侧进入、右侧输出；颜色口默认在上方，
 * mirrored 变体在下方；double 变体同时处理首尾两行/两列。
 * 所有行为通过 updateVariants 设置组件槽位，实际方向由 StaticMapEntity.rotation 决定。
 */
class MetaRowPainterBuilding extends shapez.ModMetaBuilding {
    constructor() {
        super(ROS_BUILDING_ROW_PAINTER);
    }
    static getAllVariantCombinations() {
        return [
            {
                variant: shapez.defaultBuildingVariant,
                name: "Row / Column Painter",
                description: "Paints the complete row or column from which color enters.",
            },
            {
                variant: ROS_ROW_PAINTER_VARIANT_MIRRORED,
                name: "Mirrored Row / Column Painter",
                description: "Row / column painter with the color input on the opposite side.",
            },
            {
                variant: ROS_ROW_PAINTER_VARIANT_DOUBLE,
                name: "Double-face Row / Column Painter",
                description: "Paints the first and last row or column in the color input direction.",
                regularImageBase64: 双面上色器,
                blueprintImageBase64: 双面上色器蓝图,
            },
        ];
    }
    getDimensions() {
        return new shapez.Vector(2, 1);
    }
    getSilhouetteColor() {
        return "#cd9b7d";
    }
    getIsUnlocked(root) {
        return (
            root.hubGoals.isRewardUnlocked(ROS_REWARD_ROW_PAINTER) ||
            root.hubGoals.isRewardUnlocked(ROS_REWARD_DOUBLE_PAINTER)
        );
    }
    getAvailableVariants(root) {
        const variants = [];
        if (root.hubGoals.isRewardUnlocked(ROS_REWARD_ROW_PAINTER)) {
            variants.push(
                shapez.defaultBuildingVariant,
                ROS_ROW_PAINTER_VARIANT_MIRRORED
            );
        }
        if (root.hubGoals.isRewardUnlocked(ROS_REWARD_DOUBLE_PAINTER)) {
            variants.push(ROS_ROW_PAINTER_VARIANT_DOUBLE);
        }
        return variants;
    }
    /**
     * 行列上色器的 default/mirrored 精灵直接复用原版资源；double 变体由
     * registerNewBuilding 根据占位符注册到 sprites/buildings/row_painter-double.png。
     */
    getSprite(rotationVariant, variant = shapez.defaultBuildingVariant) {
        if (variant === ROS_ROW_PAINTER_VARIANT_MIRRORED) {
            return shapez.Loader.getSprite("sprites/buildings/painter-mirrored.png");
        }
        if (variant === shapez.defaultBuildingVariant) {
            return shapez.Loader.getSprite("sprites/buildings/painter.png");
        }
        return shapez.Loader.getSprite(
            "sprites/buildings/" + this.id + "-" + variant + ".png"
        );
    }
    getPreviewSprite(rotationVariant, variant = shapez.defaultBuildingVariant) {
        return this.getSprite(rotationVariant, variant);
    }
    getBlueprintSprite(rotationVariant, variant = shapez.defaultBuildingVariant) {
        if (variant === ROS_ROW_PAINTER_VARIANT_MIRRORED) {
            return shapez.Loader.getSprite("sprites/blueprints/painter-mirrored.png");
        }
        if (variant === shapez.defaultBuildingVariant) {
            return shapez.Loader.getSprite("sprites/blueprints/painter.png");
        }
        return shapez.Loader.getSprite(
            "sprites/blueprints/" + this.id + "-" + variant + ".png"
        );
    }
    getAdditionalStatistics(root, variant) {
        if (root.gameMode.throughputDoesNotMatter()) {
            return [];
        }
        const processorType =
            variant === ROS_ROW_PAINTER_VARIANT_DOUBLE
                ? ROS_PROCESSOR_DOUBLE_PAINTER
                : ROS_PROCESSOR_ROW_PAINTER;
        const speed = root.hubGoals.getProcessorBaseSpeed(processorType);
        return [
            [shapez.T.ingame.buildingPlacement.infoTexts.speed, shapez.formatItemsPerSecond(speed)],
        ];
    }
    setupEntityComponents(entity) {
        entity.addComponent(
            new shapez.ItemProcessorComponent({
                inputsPerCharge: 2,
                processorType: ROS_PROCESSOR_ROW_PAINTER,
            })
        );
        entity.addComponent(
            new shapez.ItemEjectorComponent({
                slots: [{ pos: new shapez.Vector(1, 0), direction: shapez.enumDirection.right }],
            })
        );
        entity.addComponent(
            new shapez.ItemAcceptorComponent({
                slots: [
                    {
                        pos: new shapez.Vector(0, 0),
                        direction: shapez.enumDirection.left,
                        filter: "shape",
                    },
                    {
                        pos: new shapez.Vector(1, 0),
                        direction: shapez.enumDirection.top,
                        filter: "color",
                    },
                ],
            })
        );
    }
    /**
     * 变体只决定颜色口的本地方向和处理器类型；真正的世界方向随 StaticMapEntity.rotation
     * 在处理器中计算。这里不使用 rotationVariant 参数。
     */
    updateVariants(entity, rotationVariant, variant) {
        const colorDirection =
            variant === ROS_ROW_PAINTER_VARIANT_MIRRORED
                ? shapez.enumDirection.bottom
                : shapez.enumDirection.top;
        const isDoubleFace = variant === ROS_ROW_PAINTER_VARIANT_DOUBLE;
        entity.components.ItemAcceptor.setSlots([
            {
                pos: new shapez.Vector(0, 0),
                direction: shapez.enumDirection.left,
                filter: "shape",
            },
            {
                pos: new shapez.Vector(1, 0),
                direction: colorDirection,
                filter: "color",
            },
        ]);
        entity.components.ItemProcessor.type = isDoubleFace
            ? ROS_PROCESSOR_DOUBLE_PAINTER
            : ROS_PROCESSOR_ROW_PAINTER;
        entity.components.ItemProcessor.inputsPerCharge = 2;
        entity.components.ItemProcessor.processingRequirement = null;
    }
}
/**
 * LogicGateSystem 实例扩展。
 * - compute_ANALYZE 原先的 16 格适配仍由 ROS_GRID16_LOGIC_GATE_EXTENSION 提供。
 * - 这里补充新增模拟逻辑门和带当前实体信息的 update。
 */
const ROS_MACHINE_LOGIC_GATE_EXTENSION = () => ({
    compute_ROS_CYCLIC_SHIFTER(parameters) {
        return rosComputeVirtualCyclicShifter(this, parameters);
    },
    compute_ROS_ROW_PAINTER(parameters) {
        return rosComputeVirtualRowPainter(this, parameters);
    },
    rosEnsureMachineBindings() {
        rosEnsureLogicGateMachineBindings(this);
    },
    update() {
        return rosMachineLogicGateUpdate.call(this);
    },
});
/**
 * MetaVirtualProcessorBuilding 的新变体。
 * 旧变体全部隐藏：getAvailableVariants 只返回本次两个新模拟机器。
 */
const ROS_MACHINE_VIRTUAL_PROCESSOR_EXTENSION = ({ $old }) => ({
    getAvailableVariants(root) {
        return [ROS_VIRTUAL_CYCLIC_SHIFTER, ROS_VIRTUAL_ROW_PAINTER];
    },
    getIsUnlocked(root) {
        return this.getAvailableVariants(root).length > 0;
    },
    getSilhouetteColor(variant) {
        if (variant === ROS_VIRTUAL_CYCLIC_SHIFTER) {
            return new MetaCyclicShifterBuilding().getSilhouetteColor();
        }
        if (variant === ROS_VIRTUAL_ROW_PAINTER) {
            return new MetaRowPainterBuilding().getSilhouetteColor();
        }
        return $old.getSilhouetteColor.call(this, variant);
    },
    getSprite(rotationVariant, variant) {
        if (variant === ROS_VIRTUAL_ROW_PAINTER) {
            return shapez.Loader.getSprite("sprites/buildings/virtual_processor-painter.png");
        }
        return $old.getSprite.call(this, rotationVariant, variant);
    },
    getPreviewSprite(rotationVariant, variant) {
        if (variant === ROS_VIRTUAL_ROW_PAINTER) {
            return shapez.Loader.getSprite("sprites/buildings/virtual_processor-painter.png");
        }
        return $old.getPreviewSprite.call(this, rotationVariant, variant);
    },
    getBlueprintSprite(rotationVariant, variant) {
        if (variant === ROS_VIRTUAL_ROW_PAINTER) {
            return shapez.Loader.getSprite("sprites/blueprints/virtual_processor-painter.png");
        }
        return $old.getBlueprintSprite.call(this, rotationVariant, variant);
    },
    updateVariants(entity, rotationVariant, variant) {
        if (variant === ROS_VIRTUAL_CYCLIC_SHIFTER) {
            entity.components.LogicGate.type = ROS_LOGIC_GATE_CYCLIC_SHIFTER;
            entity.components.WiredPins.setSlots([
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.top,
                    type: shapez.enumPinSlotType.logicalEjector,
                },
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.bottom,
                    type: shapez.enumPinSlotType.logicalAcceptor,
                },
            ]);
            return;
        }
        if (variant === ROS_VIRTUAL_ROW_PAINTER) {
            entity.components.LogicGate.type = ROS_LOGIC_GATE_ROW_PAINTER;
            entity.components.WiredPins.setSlots([
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.top,
                    type: shapez.enumPinSlotType.logicalEjector,
                },
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.bottom,
                    type: shapez.enumPinSlotType.logicalAcceptor,
                },
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.right,
                    type: shapez.enumPinSlotType.logicalAcceptor,
                },
            ]);
            return;
        }
        return $old.updateVariants.call(this, entity, rotationVariant, variant);
    },
});
/**
 * 工具栏隐藏：原版 cutter/rotater/stacker/painter 不再进入 regular 工具栏，
 * 也不允许通过蓝图重新放置。原版模拟处理器仍在 wires 工具栏，但其旧变体已在上方
 * MetaVirtualProcessorBuilding 扩展中从 getAvailableVariants 移除。
 */
const ROS_MACHINE_REGULAR_MODE_EXTENSION = ({ $old }) => ({
    isBuildingExcluded(building) {
        if (
            building === shapez.MetaCutterBuilding ||
            building === shapez.MetaRotaterBuilding ||
            building === shapez.MetaStackerBuilding ||
            building === shapez.MetaPainterBuilding
        ) {
            return true;
        }
        return $old.isBuildingExcluded.call(this, building);
    },
});
/**
 * 升级列表只显示 belt、miner、循环移位器升级、行列上色升级。
 * 原版 getUpgrades() 数据不能删（belt/processors/painting 仍被速度公式使用），
 * 所以只移除 HUDShop 里其它升级项的 DOM 和句柄。
 */
const ROS_MACHINE_HUD_SHOP_EXTENSION = ({ $old }) => ({
    createElements(parent) {
        $old.createElements.call(this, parent);
        for (const upgradeId of Object.keys(this.upgradeToElements)) {
            if (ROS_VISIBLE_UPGRADE_IDS.indexOf(upgradeId) === -1) {
                const handle = this.upgradeToElements[upgradeId];
                if (handle && handle.elem && handle.elem.parentNode) {
                    handle.elem.parentNode.removeChild(handle.elem);
                }
                delete this.upgradeToElements[upgradeId];
            }
        }
    },
});
/**
 * 只统计用户可见升级项的可购买数量，避免被隐藏升级项影响店按钮上的徽标。
 */
const ROS_MACHINE_HUB_GOALS_EXTENSION = () => ({
    getAvailableUpgradeCount() {
        let count = 0;
        const upgrades = this.root.gameMode.getUpgrades();
        for (let index = 0; index < ROS_VISIBLE_UPGRADE_IDS.length; ++index) {
            const upgradeId = ROS_VISIBLE_UPGRADE_IDS[index];
            if (upgrades[upgradeId] && this.canUnlockUpgrade(upgradeId)) {
                ++count;
            }
        }
        return count;
    },
});
/**
 * 用末尾四个升级数组覆盖 belt、miner、cyclicShifter、rowPainting 的全部等级定义。
 * modifyUpgrades 监听和 RegularGameMode.getUpgrades 都会调用；每次生成新的 tier 对象，
 * 避免共享引用。数组长度就是对应升级的最大等级，不再额外填充。
 */
function rosEnsureMachineUpgrades(upgrades) {
    return rosApplyConfiguredUpgradeArrays(upgrades);
}
/**
 * RegularGameMode.getUpgrades 外包一层：即使 upgradesCache 在 mod 安装前已经生成，
 * 也能把两个新项补进同一个缓存对象；不删除原版升级数据。
 */
const ROS_MACHINE_REGULAR_GAME_MODE_EXTENSION = ({ $old }) => ({
    getUpgrades() {
        return rosEnsureMachineUpgrades($old.getUpgrades.call(this));
    },
});
function rosGetMachineUpgradeMultiplier(root, upgradeId) {
    const improvements = root && root.hubGoals && root.hubGoals.upgradeImprovements;
    if (improvements && typeof improvements[upgradeId] === "number") {
        return improvements[upgradeId];
    }
    return 1;
}
function rosGetMachineProcessorSpeed(root, processorType, upgradeId) {
    return (
        shapez.globalConfig.beltSpeedItemsPerSecond *
        rosGetMachineUpgradeMultiplier(root, upgradeId) *
        shapez.globalConfig.buildingSpeeds[processorType]
    );
}
/**
 * 注册新建筑/模拟变体的中英文名称和升级列表文字。
 */
function rosRegisterMachineTranslations(mod) {
    const en = {
        shopUpgrades: {
            [ROS_UPGRADE_CYCLIC_SHIFTER]: {
                name: "Cyclic Shifting",
                description: "Cyclic shifter speed x<currentMult> → x<newMult>",
            },
            [ROS_UPGRADE_ROW_PAINTING]: {
                name: "Row Painting",
                description: "Row / column painter speed x<currentMult> → x<newMult>",
            },
        },
        buildings: {
            [ROS_BUILDING_CYCLIC_SHIFTER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "Cyclic Shifter",
                    description: "Cyclically shifts every row or column in the machine direction.",
                },
            },
            [ROS_BUILDING_ROW_PAINTER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "Row / Column Painter",
                    description: "Paints the complete row or column from which color enters.",
                },
                [ROS_ROW_PAINTER_VARIANT_MIRRORED]: {
                    name: "Mirrored Row / Column Painter",
                    description: "Row / column painter with the color input on the opposite side.",
                },
                [ROS_ROW_PAINTER_VARIANT_DOUBLE]: {
                    name: "Double-face Row / Column Painter",
                    description:
                        "Paints the first and last row or column in the color input direction.",
                },
            },
            virtual_processor: {
                [ROS_VIRTUAL_CYCLIC_SHIFTER]: {
                    name: "Virtual Cyclic Shifter",
                    description: "Cyclically shifts each row or column in the machine direction.",
                },
                [ROS_VIRTUAL_ROW_PAINTER]: {
                    name: "Virtual Row / Column Painter",
                    description: "Paints the row or column from which the color signal enters.",
                },
            },
        },
    };
    const zhCN = {
        shopUpgrades: {
            [ROS_UPGRADE_CYCLIC_SHIFTER]: {
                name: "循环移位",
                description: "循环移位器速度 x<currentMult> → x<newMult>",
            },
            [ROS_UPGRADE_ROW_PAINTING]: {
                name: "行列上色",
                description: "行列上色器速度 x<currentMult> → x<newMult>",
            },
        },
        buildings: {
            [ROS_BUILDING_CYCLIC_SHIFTER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "循环移位器",
                    description: "将图形沿机器方向整行或整列循环移位。",
                },
            },
            [ROS_BUILDING_ROW_PAINTER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "行列上色器",
                    description: "将颜色入口方向对应的整行或整列上色。",
                },
                [ROS_ROW_PAINTER_VARIANT_MIRRORED]: {
                    name: "镜像行列上色器",
                    description: "颜色入口位于另一侧的行列上色器。",
                },
                [ROS_ROW_PAINTER_VARIANT_DOUBLE]: {
                    name: "双面上色器",
                    description: "同时为颜色入口方向上的首尾两行或两列上色。",
                },
            },
            virtual_processor: {
                [ROS_VIRTUAL_CYCLIC_SHIFTER]: {
                    name: "模拟循环移位器",
                    description: "按机器方向对图形信号逐行或逐列循环移位。",
                },
                [ROS_VIRTUAL_ROW_PAINTER]: {
                    name: "模拟行列上色器",
                    description: "按颜色信号入口方向为整行或整列上色。",
                },
            },
        },
    };
    mod.modInterface.registerTranslations("en", en);
    mod.modInterface.registerTranslations("zh-CN", zhCN);
}
/**
 * 在 Mod.init() 末尾调用：注册三种机器、模拟变体、升级、处理器和 UI 修改。
 * 此时 modInterface 与全局 shapez 已可用，且游戏 root/upgrades 尚未创建。
 * @param {Mod} mod
 */
function installRoSMachinesSupport(mod) {
    const modInterface = mod.modInterface;
    // 上一轮的图形分析器和图形查看器适配在当前文件里只有定义、没有挂接；这里补上。
    if (shapez.LogicGateSystem && shapez.LogicGateSystem.prototype) {
        modInterface.extendClass(shapez.LogicGateSystem, ROS_GRID16_LOGIC_GATE_EXTENSION);
    }
    if (shapez.HUDShapeViewer && shapez.HUDShapeViewer.prototype) {
        modInterface.extendClass(shapez.HUDShapeViewer, ROS_GRID16_SHAPE_VIEWER_EXTENSION);
    }
    // ---------- 实体机器处理器类型、基础速度和升级速度 ----------
    shapez.enumItemProcessorTypes[ROS_PROCESSOR_CYCLIC_SHIFTER] = ROS_PROCESSOR_CYCLIC_SHIFTER;
    shapez.enumItemProcessorTypes[ROS_PROCESSOR_ROW_PAINTER] = ROS_PROCESSOR_ROW_PAINTER;
    shapez.enumItemProcessorTypes[ROS_PROCESSOR_DOUBLE_PAINTER] = ROS_PROCESSOR_DOUBLE_PAINTER;
    shapez.globalConfig.buildingSpeeds[ROS_PROCESSOR_CYCLIC_SHIFTER] =
        ROS_BASE_SPEED_CYCLIC_SHIFTER;
    shapez.globalConfig.buildingSpeeds[ROS_PROCESSOR_ROW_PAINTER] = ROS_BASE_SPEED_ROW_PAINTER;
    shapez.globalConfig.buildingSpeeds[ROS_PROCESSOR_DOUBLE_PAINTER] = ROS_BASE_SPEED_ROW_PAINTER;
    shapez.MOD_ITEM_PROCESSOR_HANDLERS[ROS_PROCESSOR_CYCLIC_SHIFTER] = rosProcessCyclicShifter;
    shapez.MOD_ITEM_PROCESSOR_HANDLERS[ROS_PROCESSOR_ROW_PAINTER] = rosProcessRowPainter;
    shapez.MOD_ITEM_PROCESSOR_HANDLERS[ROS_PROCESSOR_DOUBLE_PAINTER] = rosProcessDoublePainter;
    shapez.MOD_ITEM_PROCESSOR_SPEEDS[ROS_PROCESSOR_CYCLIC_SHIFTER] = root =>
        rosGetMachineProcessorSpeed(
            root,
            ROS_PROCESSOR_CYCLIC_SHIFTER,
            ROS_UPGRADE_CYCLIC_SHIFTER
        );
    shapez.MOD_ITEM_PROCESSOR_SPEEDS[ROS_PROCESSOR_ROW_PAINTER] = root =>
        rosGetMachineProcessorSpeed(root, ROS_PROCESSOR_ROW_PAINTER, ROS_UPGRADE_ROW_PAINTING);
    shapez.MOD_ITEM_PROCESSOR_SPEEDS[ROS_PROCESSOR_DOUBLE_PAINTER] = root =>
        rosGetMachineProcessorSpeed(root, ROS_PROCESSOR_DOUBLE_PAINTER, ROS_UPGRADE_ROW_PAINTING);
    // ---------- 模拟机器逻辑门/虚拟处理器变体枚举 ----------
    shapez.enumLogicGateType[ROS_LOGIC_GATE_CYCLIC_SHIFTER] = ROS_LOGIC_GATE_CYCLIC_SHIFTER;
    shapez.enumLogicGateType[ROS_LOGIC_GATE_ROW_PAINTER] = ROS_LOGIC_GATE_ROW_PAINTER;
    shapez.enumVirtualProcessorVariants[ROS_VIRTUAL_CYCLIC_SHIFTER] =
        ROS_VIRTUAL_CYCLIC_SHIFTER;
    shapez.enumVirtualProcessorVariants[ROS_VIRTUAL_ROW_PAINTER] = ROS_VIRTUAL_ROW_PAINTER;
    // ---------- 添加原版模拟处理器的新变体（模拟机器已在 wires 工具栏中） ----------
    modInterface.addVariantToExistingBuilding(
        shapez.MetaVirtualProcessorBuilding,
        ROS_VIRTUAL_CYCLIC_SHIFTER,
        {
            name: "Virtual Cyclic Shifter",
            description: "Cyclically shifts each row or column in the machine direction.",
            regularSpriteBase64: 移位器,
            blueprintSpriteBase64: 移位器蓝图,
            tutorialImageBase64: 移位器教程,
        }
    );
    modInterface.addVariantToExistingBuilding(
        shapez.MetaVirtualProcessorBuilding,
        ROS_VIRTUAL_ROW_PAINTER,
        {
            name: "Virtual Row / Column Painter",
            description: "Paints the row or column from which the color signal enters.",
            // 主体/蓝图精灵在 MetaVirtualProcessorBuilding.getSprite 等扩展中复用原版
            // virtual_processor-painter 的资源；教程提示图也复用原版。
            // tutorialImageBase64: ROS_ORIGINAL_VIRTUAL_PAINTER_TUTORIAL_BASE64,
        }
    );
    // ---------- 注册实体建筑并添加到 regular 工具栏 ----------
    modInterface.registerNewBuilding({
        metaClass: MetaCyclicShifterBuilding,
        buildingIconBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAALUGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDIwLTA5LTE5VDE0OjM4OjQ0KzAyOjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyMC0wOS0xOVQxNDozODo0NCswMjowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6NjEwYmM4MWItNWVmNC05MDQ0LWI2MjUtZWJiOTViM2Q1YmE0IiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6ZGQzMjVmYjItYWRhMi1jZjRkLTgxMmMtYzQyNzU3NmEyYmQ0IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiB0aWZmOk9yaWVudGF0aW9uPSIxIiB0aWZmOlhSZXNvbHV0aW9uPSI3MjAwMDAvMTAwMDAiIHRpZmY6WVJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpSZXNvbHV0aW9uVW5pdD0iMiIgZXhpZjpDb2xvclNwYWNlPSI2NTUzNSIgZXhpZjpQaXhlbFhEaW1lbnNpb249IjEyOCIgZXhpZjpQaXhlbFlEaW1lbnNpb249IjEyOCI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBzdEV2dDp3aGVuPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjJmODk5Yzk2LTkxY2ItOWI0Yi04OGY3LWIyMGQ3MDUzMzBlNiIgc3RFdnQ6d2hlbj0iMjAyMC0wNS0xOFQyMDoyMjoxNCswMjowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDpiNjRjOTkxMS00MzI4LTk3NDktOTU2MC04YzdmYTdiYmViNTUiIHN0RXZ0OndoZW49IjIwMjAtMDktMTlUMTQ6Mzg6NDQrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6NjEwYmM4MWItNWVmNC05MDQ0LWI2MjUtZWJiOTViM2Q1YmE0IiBzdEV2dDp3aGVuPSIyMDIwLTA5LTE5VDE0OjM4OjQ0KzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDx4bXBNTTpEZXJpdmVkRnJvbSBzdFJlZjppbnN0YW5jZUlEPSJ4bXAuaWlkOmI2NGM5OTExLTQzMjgtOTc0OS05NTYwLThjN2ZhN2JiZWI1NSIgc3RSZWY6ZG9jdW1lbnRJRD0iYWRvYmU6ZG9jaWQ6cGhvdG9zaG9wOmRhNjYyYjUwLThkMDktODE0OS1hNTRmLTg1MmZjNjE2ZGY2MCIgc3RSZWY6b3JpZ2luYWxEb2N1bWVudElEPSJ4bXAuZGlkOjU4YTFlOTFmLTBmNmEtZDI0NC1hNTMwLTQ2ZWRhMTM4Mzg0YiIvPiA8cGhvdG9zaG9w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",
    });
    modInterface.addNewBuildingToToolbar({
        toolbar: "regular",
        location: "primary",
        metaClass: MetaCyclicShifterBuilding,
    });
    modInterface.registerNewBuilding({
        metaClass: MetaRowPainterBuilding,
        // 行/列上色器的工具栏图标也复用原版 painter 图标；double 变体没有独立工具栏
        // 图标，沿用父建筑的原始图标，其建筑/蓝图/预览使用占位符。
        buildingIconBase64: ROS_ORIGINAL_PAINTER_ICON_BASE64,
    });
    modInterface.addNewBuildingToToolbar({
        toolbar: "regular",
        location: "primary",
        metaClass: MetaRowPainterBuilding,
    });
    // ---------- 类扩展：逻辑门、模拟处理器、工具栏/升级 UI ----------
    if (shapez.LogicGateSystem) {
        modInterface.extendClass(shapez.LogicGateSystem, ROS_MACHINE_LOGIC_GATE_EXTENSION);
    }
    if (shapez.MetaVirtualProcessorBuilding) {
        modInterface.extendClass(
            shapez.MetaVirtualProcessorBuilding,
            ROS_MACHINE_VIRTUAL_PROCESSOR_EXTENSION
        );
    }
    if (shapez.RegularGameMode) {
        modInterface.extendClass(
            shapez.RegularGameMode,
            ROS_MACHINE_REGULAR_MODE_EXTENSION
        );
        modInterface.extendClass(
            shapez.RegularGameMode,
            ROS_MACHINE_REGULAR_GAME_MODE_EXTENSION
        );
    }
    if (shapez.HUDShop) {
        modInterface.extendClass(shapez.HUDShop, ROS_MACHINE_HUD_SHOP_EXTENSION);
    }
    if (shapez.HubGoals) {
        modInterface.extendClass(shapez.HubGoals, ROS_MACHINE_HUB_GOALS_EXTENSION);
    }
    // ---------- 升级注册、翻译、游戏阶段信号 ----------
    rosRegisterMachineTranslations(mod);
    if (mod.signals) {
        if (mod.signals.modifyUpgrades) {
            mod.signals.modifyUpgrades.add(rosEnsureMachineUpgrades);
        }
        if (mod.signals.gameLoadingStageEntered) {
            mod.signals.gameLoadingStageEntered.add((inGameState, stage) => {
                if (
                    !shapez.GAME_LOADING_STATES ||
                    stage !== shapez.GAME_LOADING_STATES.s5_firstUpdate
                ) {
                    return;
                }
                const root =
                    inGameState && inGameState.core ? inGameState.core.root : null;
                const system =
                    root &&
                    root.systemMgr &&
                    root.systemMgr.systems &&
                    root.systemMgr.systems.logicGate;
                rosEnsureLogicGateMachineBindings(system);
            });
        }
    }
}
// 只在原有 Mod.init 完成后追加调用，不修改已有的初始化内容和顺序。
const rosMachinesOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosMachinesOriginalModInit.call(this);
    installRoSMachinesSupport(this);
};

// ============================================================================
// 以下为新增代码：扩散器（Diffuser）及其电路层模拟版本
//
// 一、外形与方向
//   * 沿用原版横向机器的本地尺寸约定：实体扩散器本地宽 3、高 1（Vector(3,1)），
//     旋转 0° 时是 ->###-> 的横向三格；旋转 90/180/270° 后分别变成纵向/反向布局。
//   * 形状输入在本地左端 (0,0)（方向 left），输出在本地右端 (2,0)（方向 right）。
//     “机器方向”就是输出端方向，所以旋转 0° 时本地 right→世界 right，旋转 270° 时
//     本地 right→世界 top（向上扩散）。处理函数始终读 StaticMapEntity.rotation，
//     不依赖 rotationVariant，蓝图旋转后仍然正确。
//   * 模拟扩散器是 MetaVirtualProcessorBuilding 的 1×1 新变体：下方形状输入、上方输出，
//     机器方向为本地 top→世界方向（旋转 0° 时默认向上扩散，和其它原版 1×1 模拟图形
//     处理器一样）。
//
// 二、扩散规则（只处理新的 16 格图形，行优先存储）
//   * 一次扩散只参考“原图形”的快照，不会把本次已经混合出来的结果继续传给后面的格。
//   * 让颜色沿机器方向移动一格：对每个目标行/列 p，若它“逆着机器方向”的上一行/列
//     （也就是颜色来源，位于 p 的反方向）存在，则：
//         result[p] = enumColorMixingResults[原图形[p 的颜色]][原图形[上一行/列的颜色]]
//     第一个颜色是当前格原本的颜色，第二个颜色是来源行/列的颜色。
//   * 不循环：来源越界的那一条边界行/列保持原样。具体为：
//       向上：row0 ← 原 row0 + 原 row1，row1 ← 原 row1 + 原 row2，
//             row2 ← 原 row2 + 原 row3，row3 不变。
//       向下：row0 不变，row1 ← 原 row1 + 原 row0，row2 ← 原 row2 + 原 row1，
//             row3 ← 原 row3 + 原 row2。
//       向左/向右同理按列处理。
//     因此向上例：uuuurrrrgggguuuu → rrrryyyygggguuuu → yyyyyyyygggguuuu，
//     与题目例子一致；不循环，边界行/列不会“绕回”。
//   * 混合结果只通过 shapez.enumColorMixingResults 取得，不复制原版颜色位运算逻辑；
//     若后续颜色 mod 没有登记某个组合，兜底保留当前格原色并在注释中说明待精修。
//
// 三、注册内容
//   * 实体建筑 diffuser：1×1 网格中的横向 3 格，使用占位符工具栏图标/主体/蓝图/教程图；
//     基速度 1/16，使用已有 rowPainting 升级项的 upgradeImprovements 乘数。
//     通过 addNewBuildingToToolbar 加入 regular 主工具栏。
//   * 模拟变体 diffuser：注册进 MetaVirtualProcessorBuilding 与 wires 工具栏入口，
//     逻辑门类型 rosDiffuserLogic，1×1，占位符精灵。
//   * 在 RegularGameMode.isBuildingExcluded 的原扩展外再包一层，隐藏原版 MetaMixerBuilding。
//   * 与前面的机器一样：只注册新图形支持，不写原版图形兼容；模拟机器按 wires tick 速度
//     运行，不套用实体建筑的 rowPainting 升级速度。
//   * 未指定的新键位、升级需求等沿用现有占位策略；扩散器速度使用已有 rowPainting，
//     不额外新增升级项。
// ============================================================================

const ROS_PROCESSOR_DIFFUSER = "rosDiffuser";
const ROS_LOGIC_GATE_DIFFUSER = "rosDiffuserLogic";
const ROS_BUILDING_DIFFUSER = "diffuser";
const ROS_VIRTUAL_DIFFUSER = "diffuser";
const ROS_BASE_SPEED_DIFFUSER = 1 / 16;

/**
 * 实体扩散器的机器方向：本地输出端 right 转到世界方向。
 * @param {*} entity
 */
function rosGetDiffuserDirection(entity) {
    return entity.components.StaticMapEntity.localDirectionToWorld(shapez.enumDirection.right);
}

/**
 * 对行优先 16 色数组执行一次“向机器方向扩散”。
 * 所有读取都来自传入的原始 colors 快照，不会递归扩散本次结果。
 * @param {Array<string>} colors 原始 16 个颜色名
 * @param {string} direction enumDirection（颜色扩散的方向/输出方向）
 * @returns {Array<string>}
 */
function rosDiffuseColors(colors, direction) {
    const result = colors.slice();
    const mixing = shapez.enumColorMixingResults;

    for (let row = 0; row < ROS_GRID16_ROWS; ++row) {
        for (let column = 0; column < ROS_GRID16_COLUMNS; ++column) {
            let sourceRow = row;
            let sourceColumn = column;
            let hasSource = false;

            switch (direction) {
                case shapez.enumDirection.top: {
                    // 向上：颜色来源是下一行（原图形 row+1）；最后一行没有来源，保持不变。
                    if (row < ROS_GRID16_ROWS - 1) {
                        sourceRow = row + 1;
                        hasSource = true;
                    }
                    break;
                }
                case shapez.enumDirection.bottom: {
                    // 向下：颜色来源是上一行（原图形 row-1）；第一行保持不变。
                    if (row > 0) {
                        sourceRow = row - 1;
                        hasSource = true;
                    }
                    break;
                }
                case shapez.enumDirection.left: {
                    // 向左：颜色来源是右一列（原图形 column+1）；最后一列保持不变。
                    if (column < ROS_GRID16_COLUMNS - 1) {
                        sourceColumn = column + 1;
                        hasSource = true;
                    }
                    break;
                }
                case shapez.enumDirection.right: {
                    // 向右：颜色来源是左一列（原图形 column-1）；第一列保持不变。
                    if (column > 0) {
                        sourceColumn = column - 1;
                        hasSource = true;
                    }
                    break;
                }
                default: {
                    throw new Error("Invalid RoS diffuser direction: " + direction);
                }
            }

            if (!hasSource) {
                // 不循环：来源越界的边界行/列保持原色。
                continue;
            }

            const currentIndex = row * ROS_GRID16_COLUMNS + column;
            const sourceIndex = sourceRow * ROS_GRID16_COLUMNS + sourceColumn;
            const currentColor = colors[currentIndex];
            const sourceColor = colors[sourceIndex];
            const mixRow = mixing[currentColor];
            const mixedColor = mixRow && mixRow[sourceColor];

            // 颜色扩展若未登记该组合则保留当前颜色；已登记时严格使用表的第一个/第二个参数顺序。
            result[currentIndex] = mixedColor || currentColor;
        }
    }
    return result;
}

/**
 * 实体扩散器处理器（由 ItemProcessorSystem 绑定为 this）。
 * @param {{entity: *, items: Map<number, *>, outItems: Array<*>}} payload
 */
function rosProcessDiffuser(payload) {
    const inputItem = payload.items.get(0);
    if (
        !inputItem ||
        inputItem.getItemType() !== "shape" ||
        !rosGrid16IsDefinition(inputItem.definition)
    ) {
        return;
    }
    const colors = inputItem.definition.layers[0].map(item => item.color);
    const direction = rosGetDiffuserDirection(payload.entity);
    const diffusedColors = rosDiffuseColors(colors, direction);
    payload.outItems.push({
        item: rosGrid16ColorsToShapeItem(this.root, diffusedColors),
    });
}

/**
 * 模拟扩散器的逻辑门运算。它是单项形状运算，参数为 shapeItem。
 * 模拟扩散器引脚是下方输入、上方输出，因此机器方向取本地 top→世界方向。
 * @param {*} logicGateSystem
 * @param {Array<*>} parameters
 */
function rosComputeVirtualDiffuser(logicGateSystem, parameters) {
    const inputItem = parameters[0];
    if (
        !inputItem ||
        inputItem.getItemType() !== "shape" ||
        !rosGrid16IsDefinition(inputItem.definition)
    ) {
        return null;
    }
    const entity = logicGateSystem.rosCurrentEntity;
    const staticComp = entity && entity.components && entity.components.StaticMapEntity;
    const direction = staticComp
        ? staticComp.localDirectionToWorld(shapez.enumDirection.top)
        : shapez.enumDirection.top;
    const colors = inputItem.definition.layers[0].map(item => item.color);
    return rosGrid16ColorsToShapeItem(logicGateSystem.root, rosDiffuseColors(colors, direction));
}

/**
 * 补充 LogicGateSystem 的扩散器处理函数注册（沿用前面的懒绑定方案）。
 * @param {*} logicGateSystem
 */
function rosEnsureDiffuserLogicGateBinding(logicGateSystem) {
    if (!logicGateSystem || !logicGateSystem.boundOperations) {
        return;
    }
    const ops = logicGateSystem.boundOperations;
    if (
        !ops[ROS_LOGIC_GATE_DIFFUSER] &&
        typeof logicGateSystem.compute_ROS_DIFFUSER === "function"
    ) {
        ops[ROS_LOGIC_GATE_DIFFUSER] = logicGateSystem.compute_ROS_DIFFUSER.bind(logicGateSystem);
    }
}

/**
 * 1×3（本地宽 3 高 1）的实体扩散器。
 * 输入/输出在窄的横向两端：本地方向 left 进、right 出。
 */
class MetaDiffuserBuilding extends shapez.ModMetaBuilding {
    constructor() {
        super(ROS_BUILDING_DIFFUSER);
    }

    static getAllVariantCombinations() {
        return [
            {
                variant: shapez.defaultBuildingVariant,
                name: "Diffuser",
                description: "Mixes every row or column with the next original row or column in the machine direction.",
                regularImageBase64: 扩散器,
                blueprintImageBase64: 扩散器,
            },
        ];
    }

    getDimensions() {
        return new shapez.Vector(3, 1);
    }

    getSilhouetteColor() {
        return "#b58ad6";
    }

    getIsUnlocked(root) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_DIFFUSER);
    }

    getAdditionalStatistics(root) {
        if (root.gameMode.throughputDoesNotMatter()) {
            return [];
        }
        const speed = root.hubGoals.getProcessorBaseSpeed(ROS_PROCESSOR_DIFFUSER);
        return [
            [shapez.T.ingame.buildingPlacement.infoTexts.speed, shapez.formatItemsPerSecond(speed)],
        ];
    }

    setupEntityComponents(entity) {
        entity.addComponent(
            new shapez.ItemAcceptorComponent({
                slots: [
                    {
                        pos: new shapez.Vector(0, 0),
                        direction: shapez.enumDirection.left,
                        filter: "shape",
                    },
                ],
            })
        );
        entity.addComponent(
            new shapez.ItemProcessorComponent({
                inputsPerCharge: 1,
                processorType: ROS_PROCESSOR_DIFFUSER,
            })
        );
        entity.addComponent(
            new shapez.ItemEjectorComponent({
                slots: [
                    {
                        pos: new shapez.Vector(2, 0),
                        direction: shapez.enumDirection.right,
                    },
                ],
            })
        );
    }
}

/**
 * LogicGateSystem 的扩散器逻辑门扩展。
 * 包在已有机器 update 外：先确保扩散器绑定，再执行已有 update（其中会设置
 * rosCurrentEntity 并调用 boundOperations）。
 */
const ROS_DIFFUSER_LOGIC_GATE_EXTENSION = ({ $old }) => ({
    compute_ROS_DIFFUSER(parameters) {
        return rosComputeVirtualDiffuser(this, parameters);
    },

    update() {
        rosEnsureDiffuserLogicGateBinding(this);
        return $old.update.call(this);
    },
});

/**
 * MetaVirtualProcessorBuilding 的扩散器变体扩展，包在已有新变体扩展外：
 * 保留已有两个变体并追加 diffuser，同时为它配置逻辑门类型与 1×1 的输入/输出引脚。
 */
const ROS_DIFFUSER_VIRTUAL_PROCESSOR_EXTENSION = ({ $old }) => ({
    getAvailableVariants(root) {
        return $old
            .getAvailableVariants.call(this, root)
            .concat([ROS_VIRTUAL_DIFFUSER])
            .filter(variant => rosIsVirtualProcessorVariantUnlocked(root, variant));
    },

    getSilhouetteColor(variant) {
        if (variant === ROS_VIRTUAL_DIFFUSER) {
            return new MetaDiffuserBuilding().getSilhouetteColor();
        }
        return $old.getSilhouetteColor.call(this, variant);
    },

    updateVariants(entity, rotationVariant, variant) {
        if (variant === ROS_VIRTUAL_DIFFUSER) {
            entity.components.LogicGate.type = ROS_LOGIC_GATE_DIFFUSER;
            entity.components.WiredPins.setSlots([
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.top,
                    type: shapez.enumPinSlotType.logicalEjector,
                },
                {
                    pos: new shapez.Vector(0, 0),
                    direction: shapez.enumDirection.bottom,
                    type: shapez.enumPinSlotType.logicalAcceptor,
                },
            ]);
            return;
        }
        return $old.updateVariants.call(this, entity, rotationVariant, variant);
    },
});

/**
 * 在已有 RegularGameMode.isBuildingExcluded 扩展外追加：隐藏原版混色器。
 * 原版 MetaMixerBuilding 仍留在游戏注册表中（避免旧存档/内部代码引用断裂），
 * 但不会进入 regular 工具栏，也不能从蓝图重新放置。
 */
const ROS_DIFFUSER_REGULAR_MODE_EXTENSION = ({ $old }) => ({
    isBuildingExcluded(building) {
        if (building === shapez.MetaMixerBuilding) {
            return true;
        }
        return $old.isBuildingExcluded.call(this, building);
    },
});

/**
 * 扩散器及模拟变体的中英文建筑名称。
 */
function rosRegisterDiffuserTranslations(mod) {
    const en = {
        buildings: {
            [ROS_BUILDING_DIFFUSER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "Diffuser",
                    description: "Mixes each row or column with the preceding original row or column in the machine direction.",
                },
            },
            virtual_processor: {
                [ROS_VIRTUAL_DIFFUSER]: {
                    name: "Virtual Diffuser",
                    description: "Diffuses shape signal colors one row or column in the machine direction.",
                },
            },
        },
    };
    const zhCN = {
        buildings: {
            [ROS_BUILDING_DIFFUSER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "扩散器",
                    description: "将每一行或每一列与机器方向上的相邻原行或原列混合颜色。",
                },
            },
            virtual_processor: {
                [ROS_VIRTUAL_DIFFUSER]: {
                    name: "模拟扩散器",
                    description: "将图形信号颜色沿机器方向扩散一行或一列。",
                },
            },
        },
    };
    mod.modInterface.registerTranslations("en", en);
    mod.modInterface.registerTranslations("zh-CN", zhCN);
}

/**
 * 在已有 Mod.init 包装之后调用：注册扩散器实体、模拟变体、处理器、速度和隐藏规则。
 * @param {Mod} mod
 */
function installRoSDiffuserSupport(mod) {
    const modInterface = mod.modInterface;

    // ---------- 处理器类型、1/16 基速度、rowPainting 升级速度 ----------
    shapez.enumItemProcessorTypes[ROS_PROCESSOR_DIFFUSER] = ROS_PROCESSOR_DIFFUSER;
    shapez.globalConfig.buildingSpeeds[ROS_PROCESSOR_DIFFUSER] = ROS_BASE_SPEED_DIFFUSER;
    shapez.MOD_ITEM_PROCESSOR_HANDLERS[ROS_PROCESSOR_DIFFUSER] = rosProcessDiffuser;
    shapez.MOD_ITEM_PROCESSOR_SPEEDS[ROS_PROCESSOR_DIFFUSER] = root =>
        rosGetMachineProcessorSpeed(
            root,
            ROS_PROCESSOR_DIFFUSER,
            ROS_UPGRADE_ROW_PAINTING
        );

    // ---------- 模拟机器枚举 ----------
    shapez.enumLogicGateType[ROS_LOGIC_GATE_DIFFUSER] = ROS_LOGIC_GATE_DIFFUSER;
    shapez.enumVirtualProcessorVariants[ROS_VIRTUAL_DIFFUSER] = ROS_VIRTUAL_DIFFUSER;

    // ---------- 模拟机器：1×1 占位符变体，添加到原有 virtual_processor 入口 ----------
    modInterface.addVariantToExistingBuilding(
        shapez.MetaVirtualProcessorBuilding,
        ROS_VIRTUAL_DIFFUSER,
        {
            name: "Virtual Diffuser",
            description: "Diffuses shape signal colors one row or column in the machine direction.",
            regularSpriteBase64: 模拟扩散器,
            blueprintSpriteBase64: 模拟扩散器,
            // tutorialImageBase64: 占位符,
        }
    );

    // ---------- 实体扩散器：注册并添加到 regular 主工具栏 ----------
    modInterface.registerNewBuilding({
        metaClass: MetaDiffuserBuilding,
        buildingIconBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAALUGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDIwLTA5LTI0VDE0OjQ3OjI4KzAyOjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyMC0wOS0yNFQxNDo0NzoyOCswMjowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6ZTgxODEzNjctZjk3OC0xMTQzLWIyMzctYWNiMzBlZTQ1NmRkIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6NzJkNmIxZTItNzVhYi0yOTRhLWJiNDItZTA4NDcyYzY4Yjc5IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiB0aWZmOk9yaWVudGF0aW9uPSIxIiB0aWZmOlhSZXNvbHV0aW9uPSI3MjAwMDAvMTAwMDAiIHRpZmY6WVJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpSZXNvbHV0aW9uVW5pdD0iMiIgZXhpZjpDb2xvclNwYWNlPSI2NTUzNSIgZXhpZjpQaXhlbFhEaW1lbnNpb249IjEyOCIgZXhpZjpQaXhlbFlEaW1lbnNpb249IjEyOCI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBzdEV2dDp3aGVuPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjJmODk5Yzk2LTkxY2ItOWI0Yi04OGY3LWIyMGQ3MDUzMzBlNiIgc3RFdnQ6d2hlbj0iMjAyMC0wNS0xOFQyMDoyMjoxNCswMjowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDo5NDI1NzZmNC0yN2JjLTFhNGYtYjY2Zi05NGQ2MTBhZGVmYzkiIHN0RXZ0OndoZW49IjIwMjAtMDktMjRUMTQ6NDc6MjgrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6ZTgxODEzNjctZjk3OC0xMTQzLWIyMzctYWNiMzBlZTQ1NmRkIiBzdEV2dDp3aGVuPSIyMDIwLTA5LTI0VDE0OjQ3OjI4KzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDx4bXBNTTpEZXJpdmVkRnJvbSBzdFJlZjppbnN0YW5jZUlEPSJ4bXAuaWlkOjk0MjU3NmY0LTI3YmMtMWE0Zi1iNjZmLTk0ZDYxMGFkZWZjOSIgc3RSZWY6ZG9jdW1lbnRJRD0iYWRvYmU6ZG9jaWQ6cGhvdG9zaG9wOmRhNjYyYjUwLThkMDktODE0OS1hNTRmLTg1MmZjNjE2ZGY2MCIgc3RSZWY6b3JpZ2luYWxEb2N1bWVudElEPSJ4bXAuZGlkOjU4YTFlOTFmLTBmNmEtZDI0NC1hNTMwLTQ2ZWRhMTM4Mzg0YiIvPiA8cGhvdG9zaG9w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",
    });
    modInterface.addNewBuildingToToolbar({
        toolbar: "regular",
        location: "primary",
        metaClass: MetaDiffuserBuilding,
    });

    // ---------- 包在已有扩展外：逻辑门、模拟变体、原版混色器隐藏 ----------
    if (shapez.LogicGateSystem) {
        modInterface.extendClass(
            shapez.LogicGateSystem,
            ROS_DIFFUSER_LOGIC_GATE_EXTENSION
        );
    }
    if (shapez.MetaVirtualProcessorBuilding) {
        modInterface.extendClass(
            shapez.MetaVirtualProcessorBuilding,
            ROS_DIFFUSER_VIRTUAL_PROCESSOR_EXTENSION
        );
    }
    if (shapez.RegularGameMode) {
        modInterface.extendClass(
            shapez.RegularGameMode,
            ROS_DIFFUSER_REGULAR_MODE_EXTENSION
        );
    }

    // ---------- 翻译 ----------
    rosRegisterDiffuserTranslations(mod);

    // 读档进入 s5 首次更新前补齐 boundOperations；正常 update 也会懒绑定。
    if (mod.signals && mod.signals.gameLoadingStageEntered) {
        mod.signals.gameLoadingStageEntered.add((inGameState, stage) => {
            if (
                !shapez.GAME_LOADING_STATES ||
                stage !== shapez.GAME_LOADING_STATES.s5_firstUpdate
            ) {
                return;
            }
            const root = inGameState && inGameState.core ? inGameState.core.root : null;
            const system =
                root &&
                root.systemMgr &&
                root.systemMgr.systems &&
                root.systemMgr.systems.logicGate;
            rosEnsureDiffuserLogicGateBinding(system);
        });
    }
}

// 在已有 Mod.init 包装（原始初始化 + 前三种机器）之后追加扩散器安装。
const rosDiffuserOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosDiffuserOriginalModInit.call(this);
    installRoSDiffuserSupport(this);
};

// ============================================================================
// 以下为新增代码：颜色分析器模拟机器 + 工具栏位置调整
//
// 一、颜色分析器（wires 层，独立的 1×1 模拟机器）
//   * 实体 id 为 color_analyzer，大小为 1×1；上方逻辑输出颜色信号，下方逻辑输入
//     形状信号（方向相对）。旋转 90° 后输入/输出口相对方向也会跟着实际旋转。
//   * 只接受新的 16 格图形；按数据约定读取行优先 layer 的 index 0，也就是左上角
//     小格的颜色（不是原版图形分析器的右上象限），返回对应的原版 ColorItem 单例。
//   * 全是占位符精灵；解锁始终返回 true。
//   * 它是独立的 MetaBuilding 类，因为它要占据 wires 工具栏里原版图形分析器的位置；
//     不是 MetaVirtualProcessorBuilding 的变体。逻辑门类型 rosColorAnalyzerLogic，
//     通过 LogicGateSystem 的 boundOperations 懒绑定（和前面其它模拟机器一致）。
//
// 二、工具栏
//   * 原版 MetaAnalyzerBuilding（“图形分析器”）加入 RegularGameMode.isBuildingExcluded，
//     从 wires 工具栏隐藏。之前为原版颜色分析器写的 ROS_GRID16_LOGIC_GATE_EXTENSION.
//     compute_ANALYZE 原样保留、没有删除，原版逻辑门分支仍留在 LogicGateSystem 中。
//   * 颜色分析器先通过 addNewBuildingToToolbar 加入 wires 主工具栏，在
//     hudElementInitialized 阶段再把它移动到原本 MetaAnalyzerBuilding 的位置：
//     即 MetaVirtualProcessorBuilding 之后、MetaComparatorBuilding 之前（原版列表里
//     颜色分析器正是这一位）。这样不会改变其它建筑的相对顺序。
//   * regular 主工具栏：在所有 addNewBuildingToToolbar 的追加处理器都执行完之后，
//     我们的 hudElementInitialized 处理器把 MetaTrashBuilding（垃圾桶）从当前位置
//     取出并 push 到列表末尾；即题目建议的“先移除，等其它机器添加完毕后加回最后”。
//     原先由 addNewBuildingToToolbar 添加的循环移位器/行列上色器/扩散器已经在该
//     处理器之前追加完毕。
//   * 未指明的键位绑定、颜色分析器外观等继续沿用占位精修策略。
// ============================================================================

const ROS_LOGIC_GATE_COLOR_ANALYZER = "rosColorAnalyzerLogic";
const ROS_BUILDING_COLOR_ANALYZER = "color_analyzer";

/**
 * 颜色分析器的逻辑门运算：返回输入新图形左上角小格（行优先 index 0）的颜色。
 * 非新图形/无输入返回 null，不编写原版图形兼容。
 * @param {Array<*>} parameters
 */
function rosComputeColorAnalyzer(parameters) {
    const inputItem = parameters[0];
    if (
        !inputItem ||
        inputItem.getItemType() !== "shape" ||
        !rosGrid16IsDefinition(inputItem.definition)
    ) {
        return null;
    }
    const topLeftCell = inputItem.definition.layers[0][0];
    if (!topLeftCell) {
        return null;
    }
    return shapez.COLOR_ITEM_SINGLETONS[topLeftCell.color] || null;
}

/**
 * 懒注册颜色分析器的 LogicGateSystem boundOperations 入口。
 * @param {*} logicGateSystem
 */
function rosEnsureColorAnalyzerLogicGateBinding(logicGateSystem) {
    if (!logicGateSystem || !logicGateSystem.boundOperations) {
        return;
    }
    const ops = logicGateSystem.boundOperations;
    if (
        !ops[ROS_LOGIC_GATE_COLOR_ANALYZER] &&
        typeof logicGateSystem.compute_ROS_COLOR_ANALYZER === "function"
    ) {
        ops[ROS_LOGIC_GATE_COLOR_ANALYZER] = logicGateSystem.compute_ROS_COLOR_ANALYZER.bind(
            logicGateSystem
        );
    }
}


/**
 * wires 层的 1×1 颜色分析器模拟机器。
 * 上方为颜色信号输出，下方为形状信号输入；使用占位符精灵；始终解锁。
 */
class MetaColorAnalyzerBuilding extends shapez.ModMetaBuilding {
    constructor() {
        super(ROS_BUILDING_COLOR_ANALYZER);
    }

    static getAllVariantCombinations() {
        return [
            {
                variant: shapez.defaultBuildingVariant,
                name: "Color Analyzer",
                description: "Outputs the color of the top-left cell of a 16-cell shape signal.",
                regularImageBase64: 颜色分析器,
                blueprintImageBase64: 颜色分析器蓝图,
                tutorialImageBase64: 颜色分析器教程,
            },
        ];
    }

    getLayer() {
        return "wires";
    }

    getRenderPins() {
        return false;
    }

    getDimensions() {
        return new shapez.Vector(1, 1);
    }

    getSilhouetteColor() {
        return "#3a52bc";
    }

    getIsUnlocked(root) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_COLOR_ANALYZER);
    }

    setupEntityComponents(entity) {
        entity.addComponent(
            new shapez.WiredPinsComponent({
                slots: [
                    {
                        pos: new shapez.Vector(0, 0),
                        direction: shapez.enumDirection.top,
                        type: shapez.enumPinSlotType.logicalEjector,
                    },
                    {
                        pos: new shapez.Vector(0, 0),
                        direction: shapez.enumDirection.bottom,
                        type: shapez.enumPinSlotType.logicalAcceptor,
                    },
                ],
            })
        );
        entity.addComponent(
            new shapez.LogicGateComponent({
                type: ROS_LOGIC_GATE_COLOR_ANALYZER,
            })
        );
    }
}

/**
 * LogicGateSystem 扩展：包在已有 update 外面，先注册颜色分析器运算再调用旧 update。
 * 旧 update 会设置 rosCurrentEntity 并处理前面添加入的循环移位/上色/扩散等逻辑门。
 */
const ROS_COLOR_ANALYZER_LOGIC_GATE_EXTENSION = ({ $old }) => ({
    compute_ROS_COLOR_ANALYZER(parameters) {
        return rosComputeColorAnalyzer(parameters);
    },

    update() {
        rosEnsureColorAnalyzerLogicGateBinding(this);
        return $old.update.call(this);
    },
});

/**
 * 在已有 RegularGameMode.isBuildingExcluded 扩展外再包一层：
 * 隐藏原版图形分析器 MetaAnalyzerBuilding（仅从工具栏/蓝图可选建筑中排除）。
 * 原版颜色分析器实体/旧存档逻辑仍保留在游戏注册表，之前写的 compute_ANALYZE 修改也保留。
 */
const ROS_COLOR_ANALYZER_REGULAR_MODE_EXTENSION = ({ $old }) => ({
    isBuildingExcluded(building) {
        if (building === shapez.MetaAnalyzerBuilding) {
            return true;
        }
        return $old.isBuildingExcluded.call(this, building);
    },
});

/**
 * 把颜色分析器放到 wires 工具栏中原版图形分析器的位置。
 * 先清理可能的重复项/原版颜色分析器，再插到 comparator 之前（找不到时回退到
 * transistor 之前、virtual_processor 之后或末尾）。
 * @param {*} toolbar HUDWiresToolbar 实例
 */
function rosPlaceColorAnalyzerInWiresToolbar(toolbar) {
    if (!toolbar || !Array.isArray(toolbar.primaryBuildings)) {
        return;
    }
    const list = toolbar.primaryBuildings;
    for (let index = list.length - 1; index >= 0; --index) {
        if (
            list[index] === MetaColorAnalyzerBuilding ||
            list[index] === shapez.MetaAnalyzerBuilding
        ) {
            list.splice(index, 1);
        }
    }

    let insertionIndex = list.indexOf(shapez.MetaComparatorBuilding);
    if (insertionIndex < 0) {
        insertionIndex = list.indexOf(shapez.MetaTransistorBuilding);
    }
    if (insertionIndex < 0) {
        const virtualProcessorIndex = list.indexOf(shapez.MetaVirtualProcessorBuilding);
        insertionIndex = virtualProcessorIndex >= 0 ? virtualProcessorIndex + 1 : list.length;
    }
    list.splice(insertionIndex, 0, MetaColorAnalyzerBuilding);
}

/**
 * regular 工具栏：把所有新增机器都追加完成后，把垃圾桶移动到最后一个位置。
 * @param {*} toolbar HUDBuildingsToolbar 实例
 */
function rosMoveTrashToEnd(toolbar) {
    if (!toolbar || !Array.isArray(toolbar.primaryBuildings)) {
        return;
    }
    const list = toolbar.primaryBuildings;
    const trashIndex = list.indexOf(shapez.MetaTrashBuilding);
    if (trashIndex < 0) {
        return;
    }
    list.splice(trashIndex, 1);
    list.push(shapez.MetaTrashBuilding);
}

/**
 * 颜色分析器中英文名称/描述。
 */
function rosRegisterColorAnalyzerTranslations(mod) {
    mod.modInterface.registerTranslations("en", {
        buildings: {
            [ROS_BUILDING_COLOR_ANALYZER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "Color Analyzer",
                    description: "Outputs the color of the top-left cell of a 16-cell shape signal.",
                },
            },
        },
    });
    mod.modInterface.registerTranslations("zh-CN", {
        buildings: {
            [ROS_BUILDING_COLOR_ANALYZER]: {
                [shapez.defaultBuildingVariant]: {
                    name: "颜色分析器",
                    description: "输出输入图形信号左上角小格的颜色。",
                },
            },
               },
    });
}

/**
 * 在已有 Mod.init 包装链之后调用：注册颜色分析器模拟机器，并安装工具栏位置处理器。
 * @param {Mod} mod
 */
function installRoSColorAnalyzerSupport(mod) {
    const modInterface = mod.modInterface;

    shapez.enumLogicGateType[ROS_LOGIC_GATE_COLOR_ANALYZER] = ROS_LOGIC_GATE_COLOR_ANALYZER;

    // 注册独立的新 wires 层模拟建筑；使用占位符图标/主体/蓝图/教程图。
    modInterface.registerNewBuilding({
        metaClass: MetaColorAnalyzerBuilding,
        buildingIconBase64: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAALUGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDIwLTA5LTI0VDExOjQxOjA5KzAyOjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyMC0wOS0yNFQxMTo0MTowOSswMjowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6OTcwNGY1MGUtZmMyZi0xMjQ5LWIwYmEtODgwOTAxYjYwYzIxIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6YjUzOGFlYmItOTczNS1kZjQxLTgwM2UtZTBiMTExNjU4NDk4IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiB0aWZmOk9yaWVudGF0aW9uPSIxIiB0aWZmOlhSZXNvbHV0aW9uPSI3MjAwMDAvMTAwMDAiIHRpZmY6WVJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpSZXNvbHV0aW9uVW5pdD0iMiIgZXhpZjpDb2xvclNwYWNlPSI2NTUzNSIgZXhpZjpQaXhlbFhEaW1lbnNpb249IjEyOCIgZXhpZjpQaXhlbFlEaW1lbnNpb249IjEyOCI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBzdEV2dDp3aGVuPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjJmODk5Yzk2LTkxY2ItOWI0Yi04OGY3LWIyMGQ3MDUzMzBlNiIgc3RFdnQ6d2hlbj0iMjAyMC0wNS0xOFQyMDoyMjoxNCswMjowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDo4YThjNGJiZC1jZjY3LWE3NDctYWQzOC00MTE3ZmNhNDgyOWYiIHN0RXZ0OndoZW49IjIwMjAtMDktMjRUMTE6NDE6MDkrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6OTcwNGY1MGUtZmMyZi0xMjQ5LWIwYmEtODgwOTAxYjYwYzIxIiBzdEV2dDp3aGVuPSIyMDIwLTA5LTI0VDExOjQxOjA5KzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDx4bXBNTTpEZXJpdmVkRnJvbSBzdFJlZjppbnN0YW5jZUlEPSJ4bXAuaWlkOjhhOGM0YmJkLWNmNjctYTc0Ny1hZDM4LTQxMTdmY2E0ODI5ZiIgc3RSZWY6ZG9jdW1lbnRJRD0iYWRvYmU6ZG9jaWQ6cGhvdG9zaG9wOmRhNjYyYjUwLThkMDktODE0OS1hNTRmLTg1MmZjNjE2ZGY2MCIgc3RSZWY6b3JpZ2luYWxEb2N1bWVudElEPSJ4bXAuZGlkOjU4YTFlOTFmLTBmNmEtZDI0NC1hNTMwLTQ2ZWRhMTM4Mzg0YiIvPiA8cGhvdG9zaG9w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",
    });
    modInterface.addNewBuildingToToolbar({
        toolbar: "wires",
        location: "primary",
        metaClass: MetaColorAnalyzerBuilding,
    });

    if (shapez.LogicGateSystem) {
        modInterface.extendClass(
            shapez.LogicGateSystem,
            ROS_COLOR_ANALYZER_LOGIC_GATE_EXTENSION
        );
    }
    if (shapez.RegularGameMode) {
        modInterface.extendClass(
            shapez.RegularGameMode,
            ROS_COLOR_ANALYZER_REGULAR_MODE_EXTENSION
        );
    }

    rosRegisterColorAnalyzerTranslations(mod);

    // HUD元素初始化信号按注册顺序调用 receiver；这里是在本函数调用的
    // addNewBuildingToToolbar 之后注册的，因此会看到颜色分析器已追加、以及前面
    // 三种机器已经追加的点位，再执行最终排序。
    if (mod.signals && mod.signals.hudElementInitialized) {
        mod.signals.hudElementInitialized.add(element => {
            if (!element || !element.constructor) {
                return;
            }
            const name = element.constructor.name;
            if (name === "HUDWiresToolbar") {
                rosPlaceColorAnalyzerInWiresToolbar(element);
            } else if (name === "HUDBuildingsToolbar") {
                rosMoveTrashToEnd(element);
            }
        });
    }

    // s5 首次 update 前预绑定；正常 update 也会懒绑定。
    if (mod.signals && mod.signals.gameLoadingStageEntered) {
        mod.signals.gameLoadingStageEntered.add((inGameState, stage) => {
            if (
                !shapez.GAME_LOADING_STATES ||
                stage !== shapez.GAME_LOADING_STATES.s5_firstUpdate
            ) {
                return;
            }
            const root = inGameState && inGameState.core ? inGameState.core.root : null;
            const system =
                root &&
                root.systemMgr &&
                root.systemMgr.systems &&
                root.systemMgr.systems.logicGate;
            rosEnsureColorAnalyzerLogicGateBinding(system);
        });
    }
}

// 在已有 Mod.init 包装链（原始初始化 + 前面的机器）之后追加颜色分析器安装。
const rosColorAnalyzerOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosColorAnalyzerOriginalModInit.call(this);
    installRoSColorAnalyzerSupport(this);
};

// ============================================================================
// 以下为新增代码：替换世界地图矿物生成逻辑
//
// 原版 MapChunk.generateLowerLayer() 的流程是：
//   1. 用 (chunk.x + "|" + chunk.y + "|" + root.map.seed) 构造每个区块独立的 rng；
//   2. 先查 generatePredefined(rng)（中心附近有固定保底矿）；
//   3. 再走 generatePatches(...)（按到中心距离决定概率、大小和类型）。
//
// 新规则只重写 generatePredefined 和 generatePatches，不改变 rng 的种子来源：
//   * generatePredefined 永远返回 false：中心附近不再有任何固定保底矿物，所有区块
//     一视同仁；旧矿脉仍保留在源码/备份中，但不再被生成调用。
//   * 每个 16×16 世界区块只在 generatePatches 中消费一次 rng.next()：
//       - 概率 1/4 生成一个矿脉，否则本区块没有矿物；
//       - 若生成，再消费一次随机等概率（各 1/4）选择：
//           1) 新图形 "uuuuuuuuuuuuuuuu"（一个无色 16 格方块的 ShapeItem）
//           2) 原版红色 ColorItem (color-r)
//           3) 原版绿色 ColorItem (color-g)
//           4) 原版蓝色 ColorItem (color-b)
//   * 矿脉固定占据区块中心的 4×4=16 格（16×16 区块本地坐标 x/y 均为 6..9）。
//     整块 16 格一次性填入同一个 BaseItem，不按格单独随机；与到原点的距离、区块
//     坐标、种子以外的任何条件都无关，也没有距离导致的类型/大小限制。
//   * 每个生成的矿脉只向 this.patches 添加一条记录（pos 为 4×4 中心，item 为所选
//     矿物，size=4）。地图低清/高清渲染都从 lowerLayer 和 patches 读取，因此无需改
//     绘制代码；shape 类型矿脉也会按原版 MapChunkView 的 patch 逻辑绘制。
// ============================================================================

const ROS_MINERAL_CHANCE = 1 / 4;
const ROS_MINERAL_PATCH_SIDE = 4;
const ROS_MINERAL_TYPE_COUNT = 4;

/**
 * 按等概率索引创建矿物对应的原版 BaseItem 单例/ShapeItem。
 * 0=无色新图形，1=红，2=绿，3=蓝。
 * @param {*} chunk
 * @param {number} typeIndex
 */
function rosCreateMineralItem(chunk, typeIndex) {
    switch (typeIndex) {
        case 0: {
            return chunk.root.shapeDefinitionMgr.getShapeItemFromShortKey(
                ROS_GRID16_UNCOLORED_SHORT_KEY
            );
        }
        case 1: {
            return shapez.COLOR_ITEM_SINGLETONS[shapez.enumColors.red];
        }
        case 2: {
            return shapez.COLOR_ITEM_SINGLETONS[shapez.enumColors.green];
        }
        case 3: {
            return shapez.COLOR_ITEM_SINGLETONS[shapez.enumColors.blue];
        }
        default: {
            throw new Error("Invalid RoS mineral type index: " + typeIndex);
        }
    }
}

/**
 * 在区块中心写入一个固定的 4×4 矿脉，并用同一个 item 填满 16 格。
 * @param {*} chunk MapChunk 实例
 * @param {*} item BaseItem（ShapeItem 或 ColorItem 单例）
 */
function rosGenerateCenteredMineral(chunk, item) {
    const chunkSize = shapez.globalConfig.mapChunkSize;
    const side = ROS_MINERAL_PATCH_SIDE;
    const startX = Math.floor((chunkSize - side) / 2);
    const startY = Math.floor((chunkSize - side) / 2);

    for (let x = startX; x < startX + side; ++x) {
        for (let y = startY; y < startY + side; ++y) {
            chunk.lowerLayer[x][y] = item;
        }
    }

    chunk.patches.push({
        // 矿脉 4×4 的几何中心（本地瓦片坐标的平均值），供原版地图资源预览使用。
        pos: new shapez.Vector(startX + (side - 1) / 2, startY + (side - 1) / 2),
        item,
        size: side,
    });
}

/**
 * MapChunk 的矿物生成扩展。
 * 原版 generateLowerLayer 会按顺序调用这两个方法；通过覆盖它们，旧的
 * generatePredefined 保底与按距离随机逻辑都被替换，而 RNG 的种子来源保持原版。
 */
const ROS_MINERAL_MAP_CHUNK_EXTENSION = ({ $old }) => ({
    generatePredefined(rng) {
        // 不设置任何固定保底矿物；中心区块也走统一随机规则。
        return false;
    },

    generatePatches({ rng, chunkCenter, distanceToOriginInChunks }) {
        // 每个区块只尝试一次；不读取 chunkCenter / distanceToOriginInChunks。
        if (rng.next() >= ROS_MINERAL_CHANCE) {
            return;
        }
        // 1/4 概率已命中；再等概率选择 4 种矿物之一。
        const typeIndex = rng.nextIntRange(0, ROS_MINERAL_TYPE_COUNT);
        const item = rosCreateMineralItem(this, typeIndex);
        rosGenerateCenteredMineral(this, item);
    },
});

/**
 * 在 Mod.init 链的最后安装矿物生成扩展；此时 MapChunk 尚未被任何地图创建过程实例化。
 * 即使之前在 init 中把新图形权重设为 0，也不会影响这里的 u16 矿脉生成。
 * @param {Mod} mod
 */
function installRoSMineralGenerationSupport(mod) {
    if (shapez.MapChunk) {
        mod.modInterface.extendClass(shapez.MapChunk, ROS_MINERAL_MAP_CHUNK_EXTENSION);
    }
}

// 在已有 Mod.init 包装链（原始初始化 + 已有机器/颜色分析器）之后追加矿物生成安装。
const rosMineralOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosMineralOriginalModInit.call(this);
    installRoSMineralGenerationSupport(this);
};

// ============================================================================
// 以下为新增代码：关卡数组、关卡奖励解锁、蓝图图形与自由模式随机目标
//
// 一、关卡数组使用说明
//   * ROS_LEVEL_DEFINITIONS 每一项就是游戏消费的一个 LevelDefinition，字段与原版一致：
//       shape          目标图形的 16 位短码；
//       required       数量模式的交付个数；速度模式表示“每秒需求”；
//       reward         原版 enumHubGoalRewards 中的解锁奖励键，或下面新注册的 ROS_REWARD_*；
//       throughputOnly false=数量关卡，true=速度关卡（原版字段名）。
//     调整关卡设计时直接改这一项数组：形状、数量、速度/数量类型、奖励都可以改。
//   * 前 25 项逐项照抄原版 STANDALONE_LEVELS 的图形、需求、奖励与类型（国际版/非中国
//     特殊形状的那一支）。其中 cutter/rotater/painter/mixer/stacker/virtual_processing
//     等奖励仍指向已被工具栏隐藏的原版机器——按要求先保留原版奖励键，后续根据测试
//     决定是否改挂到新机器上；不要因为“机器已隐藏”就把这些奖励从数组里删掉。
//   * 原版第 26 项是 reward_freeplay。现在改为第 26～33 项依次解锁八个之前新增的
//     机器/变体：循环移位器、模拟循环移位器、行列上色器（默认+镜像）、双面上色器、
//     模拟行列上色器、扩散器、模拟扩散器、颜色分析器。
//   * 第 26 项起的目标图形先用 uuuuuuuuuuuuuuuu 占位；数量/速度类型暂填数量模式，
//     required=50000 只是占位值，之后按实测节奏调整。数组结束后的关卡进入自由模式，
//     自由模式目标由下方算法生成、速度固定 16 图形/秒，不再需要逐项写进数组。
//   * 蓝图消耗图形独立放在 ROS_BLUEPRINT_SHAPE 变量中，单独注释，避免混进关卡数组。
//
// 二、奖励与解锁
//   * 八个新奖励键同时注册到 enumHubGoalRewards（以及 enumHubGoalRewardsToContentUnlocked
//     的解锁提示映射），并给 storyRewards 补齐中英文标题/描述，避免 HUDUnlockNotification
//     读取 T.storyRewards[reward] 时为空。
//   * 对应实体建筑的 getIsUnlocked 改为 hubGoals.isRewardUnlocked(新奖励)。
//     行列上色器建筑在 base 或 double 任一奖励解锁后可见，其 getAvailableVariants
//     只返回已解锁的 default/mirrored/double 变体。
//     MetaVirtualProcessorBuilding 的三个新模拟变体各有独立奖励：
//     getAvailableVariants 只返回已获得对应变体奖励的变体；尚未解锁任何新变体时，
//     整个模拟处理器按钮由 getIsUnlocked 隐藏。原版奖励 reward_virtual_processing
//     仍然存在，但不再绕过这几个新机器的解锁条件。
//   * 新奖励只是先占住 26～33 关；具体关卡类型/需求/顺序都可以直接改数组和这里的
//     奖励常量/解锁映射。
//
// 三、自由模式随机图形（超出数组长度的关卡）
//   * 颜色按关卡数对 4 取模选择：
//       2 mod 4：从红/绿/蓝取 1 种；
//       0 mod 4：使用红/绿/蓝全部 3 种；
//       奇数：从红/绿/蓝取 2 种（等概率排除一种）。
//   * 操作次数按关卡数对 4 取模选择：
//       2 mod 4：8 或 16（等概率）；
//       0 mod 4：8/16/24/32（等概率）；
//       奇数：8(1/4)、16(1/2)、24(1/4)。
//   * 每次操作：先等概率选方向；1/4 上色、3/4 移动；
//       上色时再 1/4 双面、3/4 单面，并从本关颜色集合等概率选颜色；
//       移动时再 1/4 扩散、3/4 循环移位。
//     上色调用 rosPaintLineColors，移动调用 rosDiffuseColors/rosCyclicShiftColors，
//     因此和机器一样使用 enumColorMixingResults 且不另写一套形状运算。
//     不剔除无意义操作序列（如连续两次同色上色、来回循环移位），完全按次数执行。
//   * 随机种子与原版 freeplay 一致：root.map.seed + "/" + level；同一个存档关卡可复现。
//   * 超出数组长度的关卡：computeNextGoal 仍使用原版的结构，但把 required 固定为 16，
//     throughputOnly=true，reward=no_reward_freeplay；不随自由模式关卡数增长。
// ============================================================================

const ROS_REWARD_CYCLIC_SHIFTER = "reward_ros_cyclic_shifter";
const ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER = "reward_ros_virtual_cyclic_shifter";
const ROS_REWARD_ROW_PAINTER = "reward_ros_row_painter";
const ROS_REWARD_DOUBLE_PAINTER = "reward_ros_double_painter";
const ROS_REWARD_VIRTUAL_ROW_PAINTER = "reward_ros_virtual_row_painter";
const ROS_REWARD_DIFFUSER = "reward_ros_diffuser";
const ROS_REWARD_VIRTUAL_DIFFUSER = "reward_ros_virtual_diffuser";
const ROS_REWARD_COLOR_ANALYZER = "reward_ros_color_analyzer";

const ROS_GOAL_PLACEHOLDER = "uuuuuuuuuuuuuuuu";

// 蓝图消耗图形：与关卡目标/矿物无关，单独一个变量方便调整。
// 当前先使用新图形的无色 16 格占位；需要换回原版图形时直接修改此短码。
const ROS_BLUEPRINT_SHAPE = "uuuuuuuuuuuuuuuu";

shapez.enumHubGoalRewardsToContentUnlocked[shapez.enumHubGoalRewards.reward_cutter_and_trash]=[[shapez.MetaTrashBuilding,shapez.defaultBuildingVariant]];

/**
 * 关卡数组：逐项注释了原版关卡名/用途，以及第 26 关起的占位解锁奖励。
 * 每项字段含义见本段顶部说明。
 */
const ROS_LEVEL_DEFINITIONS = [
    // 1. 原版 Circle；数量模式；奖励：切割器与垃圾桶（原版机器已隐藏，奖励先保留）。
    {
        shape: "uuuuuuuuuuuuuuuu",
        required: 16,
        reward: ROS_REWARD_ROW_PAINTER,
        throughputOnly: false,
    },
    // 2. 原版 Cutter 目标；数量模式；无奖励。
    {
        shape: "gggguuuuuuuuuuuu",
        required: 32,
        reward: shapez.enumHubGoalRewards.reward_cutter_and_trash,
        throughputOnly: false,
    },
    // 3. 原版 Rectangle；数量模式；奖励：平衡器。
    {
        shape: "rrrrruurruurrrrr",
        required: 8,
        reward: shapez.enumHubGoalRewards.reward_balancer,
        throughputOnly: false,
    },
    // 4. 原版 RuRu----；数量模式；奖励：旋转器（原版机器已隐藏，奖励先保留）。
    {
        shape: "buubbuubbuubbuub",
        required: 16,
        reward: shapez.enumHubGoalRewards.reward_tunnel,
        throughputOnly: false,
    },
    // 5. 原版 Cu----Cu；数量模式；奖励：隧道。
    {
        shape: "bbbbuuuuuuuubbbb",
        required: 32,
        reward: shapez.enumHubGoalRewards.no_reward,
        throughputOnly: false,
    },
    // 6. 原版 Cu------；数量模式；奖励：上色器（原版机器已隐藏，奖励先保留）。
    {
        shape: "bbbbguugguugbbbb",
        required: 64,
        reward: ROS_REWARD_CYCLIC_SHIFTER,
        throughputOnly: false,
    },
    // 7. 原版 CrCrCrCr；数量模式；奖励：逆时针旋转器。
    {
        shape: "gggggggggggggggg",
        required: 128,
        reward: shapez.enumHubGoalRewards.reward_merger,
        throughputOnly: false,
    },
    // 8. 原版 RbRb----；数量模式；奖励：混色器（原版机器已隐藏，奖励先保留）。
    {
        shape: "bggbbggbbggbbggb",
        required: 256,
        reward: shapez.enumHubGoalRewards.reward_miner_chainable,
        throughputOnly: false,
    },
    // 9. 原版 CpCpCpCp（混合紫色）；数量模式；奖励：合并器。
    {
        shape: "rrrrrggrrggrrrrr",
        required: 256,
        reward: ROS_REWARD_DIFFUSER,
        throughputOnly: false,
    },
    // 10. 原版 ScScScSc；数量模式；奖励：堆叠器（原版机器已隐藏，奖励先保留）。
    {
        shape: "bbbbbccbbccbbbbb",
        required: 512,
        reward: shapez.enumHubGoalRewards.reward_underground_belt_tier_2,
        throughputOnly: false,
    },
    // 11. 原版 CgScScCg；数量模式；奖励：可串联采矿机。
    {
        shape: "urrugyyggyygurru",
        required: 256,
        reward: ROS_REWARD_DOUBLE_PAINTER,
        throughputOnly: false,
    },
    // 12. 原版 CbCbCbRb:CwCwCwCw；数量模式；奖励：蓝图。
    {
        shape: ROS_BLUEPRINT_SHAPE,
        required: 1024,
        reward: shapez.enumHubGoalRewards.reward_blueprints,
        throughputOnly: false,
    },
    // 13. 原版 RpRpRpRp:CwCwCwCw；数量模式；奖励：地下传送带二级。
    {
        shape: "RpRpRpRp",
        required: 3800,
        reward: shapez.enumHubGoalRewards.no_reward,
        throughputOnly: false,
    },
    // 14. 原版 --Cg----:--Cr----；速度模式（8/秒）；奖励：传送带读取器。
    {
        shape: "--Cg----",
        required: 8,
        reward: shapez.enumHubGoalRewards.reward_belt_reader,
        throughputOnly: true,
    },
    // 15. 原版 SrSrSrSr:CyCyCyCy；数量模式；奖励：储物仓。
    {
        shape: "SrSrSrSr",
        required: 10000,
        reward: shapez.enumHubGoalRewards.reward_storage,
        throughputOnly: false,
    },
    // 16. 原版 SrSrSrSr:CyCyCyCy:SwSwSwSw；数量模式；奖励：四向切割器（原版机器已隐藏，奖励先保留）。
    {
        shape: "SrSrSrSr:CyCyCyCy:SwSwSwSw",
        required: 6000,
        reward: shapez.enumHubGoalRewards.reward_cutter_quad,
        throughputOnly: false,
    },
    // 17. 原版 CbRbRbCb:CwCwCwCw:WbWbWbWb；数量模式；奖励：双面上色器（原版机器已隐藏，奖励先保留）。
    {
        shape: "CbRbRbCb:CwCwCwCw:WbWbWbWb",
        required: 20000,
        reward: shapez.enumHubGoalRewards.reward_painter_double,
        throughputOnly: false,
    },
    // 18. 原版 Sg----Sg:CgCgCgCg:--CyCy--；数量模式；奖励：180° 旋转器。
    {
        shape: "Sg----Sg:CgCgCgCg:--CyCy--",
        required: 20000,
        reward: shapez.enumHubGoalRewards.reward_rotater_180,
        throughputOnly: false,
    },
    // 19. 原版 CpRpCp--:SwSwSwSw；数量模式；奖励：紧凑分流器。
    {
        shape: "CpRpCp--:SwSwSwSw",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_splitter,
        throughputOnly: false,
    },
    // 20. 原版最终游戏图形 RuCw--Cw:----Ru--；数量模式；奖励：电线上色器/拉杆。
    {
        shape: "RuCw--Cw:----Ru--",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_wires_painter_and_levers,
        throughputOnly: false,
    },
    // 21. 原版 CrCwCrCw:CwCrCwCr:CrCwCrCw:CwCrCwCr；数量模式；奖励：过滤器。
    {
        shape: "CrCwCrCw:CwCrCwCr:CrCwCrCw:CwCrCwCr",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_filter,
        throughputOnly: false,
    },
    // 22. 原版 Cg----Cr:Cw----Cw:Sy------:Cy----Cy；数量模式；奖励：恒定信号。
    {
        shape: "Cg----Cr:Cw----Cw:Sy------:Cy----Cy",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_constant_signal,
        throughputOnly: false,
    },
    // 23. 原版 CcSyCcSy:SyCcSyCc:CcSyCcSy；数量模式；奖励：显示器。
    {
        shape: "CcSyCcSy:SyCcSyCc:CcSyCcSy",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_display,
        throughputOnly: false,
    },
    // 24. 原版 CcRcCcRc:RwCwRwCw:Sr--Sw--:CyCyCyCy；数量模式；奖励：逻辑门。
    {
        shape: "CcRcCcRc:RwCwRwCw:Sr--Sw--:CyCyCyCy",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_logic_gates,
        throughputOnly: false,
    },
    // 25. 原版 Rg--Rg--:CwRwCwRw:--Rg--Rg；数量模式；奖励：虚拟处理（原版模拟机器变体已隐藏，先保留奖励）。
    {
        shape: "Rg--Rg--:CwRwCwRw:--Rg--Rg",
        required: 25000,
        reward: shapez.enumHubGoalRewards.reward_virtual_processing,
        throughputOnly: false,
    },
    // 26. 新奖励：循环移位器（实体）。目标 u16/数量 50000 均为占位，后续实测调整。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_CYCLIC_SHIFTER,
        throughputOnly: false,
    },
    // 27. 新奖励：模拟循环移位器。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER,
        throughputOnly: false,
    },
    // 28. 新奖励：行列上色器（实体，解锁默认与镜像变体）。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_ROW_PAINTER,
        throughputOnly: false,
    },
    // 29. 新奖励：双面上色器（行列上色器的 double 变体）。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_DOUBLE_PAINTER,
        throughputOnly: false,
    },
    // 30. 新奖励：模拟行列上色器。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_VIRTUAL_ROW_PAINTER,
        throughputOnly: false,
    },
    // 31. 新奖励：扩散器（实体）。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_DIFFUSER,
        throughputOnly: false,
    },
    // 32. 新奖励：模拟扩散器。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_VIRTUAL_DIFFUSER,
        throughputOnly: false,
    },
    // 33. 新奖励：颜色分析器。目标/需求占位。
    {
        shape: ROS_GOAL_PLACEHOLDER,
        required: 50000,
        reward: ROS_REWARD_COLOR_ANALYZER,
        throughputOnly: false,
    },
];

/**
 * 把原版关卡数组替换为本 mod 的关卡数组；每项复制一遍避免外部修改字面量。
 * @param {Array} levels 原版 generateLevelDefinitions 传入的可变数组
 */
function rosApplyRoSLevelDefinitions(levels) {
    if (!Array.isArray(levels)) {
        return;
    }
    levels.length = 0;
    for (let index = 0; index < ROS_LEVEL_DEFINITIONS.length; ++index) {
        levels.push({ ...ROS_LEVEL_DEFINITIONS[index] });
    }
}

/**
 * 判断某个模拟处理器变体是否已经获得对应实体机器的解锁奖励。
 * 供给 MetaVirtualProcessorBuilding.getAvailableVariants 过滤使用。
 * @param {*} root
 * @param {string} variant
 */
function rosIsVirtualProcessorVariantUnlocked(root, variant) {
    if (!root || !root.hubGoals) {
        return false;
    }
    if (variant === ROS_VIRTUAL_CYCLIC_SHIFTER) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER);
    }
    if (variant === ROS_VIRTUAL_ROW_PAINTER) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_VIRTUAL_ROW_PAINTER);
    }
    if (variant === ROS_VIRTUAL_DIFFUSER) {
        return root.hubGoals.isRewardUnlocked(ROS_REWARD_VIRTUAL_DIFFUSER);
    }
    return true;
}

/**
 * 注册八个新奖励的中英文解锁提示文字（HUDUnlockNotification 会读取 storyRewards）。
 * 标题/描述先按解锁内容占位，后续可精修文案。
 */
function rosRegisterRoSLevelRewardTranslations(mod) {
    mod.modInterface.registerTranslations("en", {
        storyRewards: {
            [ROS_REWARD_CYCLIC_SHIFTER]: {
                title: "Cyclic Shifter",
                desc: "You unlocked the <strong>Cyclic Shifter</strong>. It cyclically shifts rows or columns of 16-cell shapes in the machine direction.",
            },
            [ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER]: {
                title: "Virtual Cyclic Shifter",
                desc: "You unlocked the <strong>Virtual Cyclic Shifter</strong> for the wires layer. It cyclically shifts shape signals in the machine direction.",
            },
            [ROS_REWARD_ROW_PAINTER]: {
                title: "Row / Column Painter",
                desc: "You unlocked the <strong>Row / Column Painter</strong> and its mirrored variant. They paint a whole row or column selected by the color input direction.",
            },
            [ROS_REWARD_DOUBLE_PAINTER]: {
                title: "Double-face Row / Column Painter",
                desc: "You unlocked the <strong>Double-face Row / Column Painter</strong> variant. It paints both the first and last row or column in the color input direction.",
            },
            [ROS_REWARD_VIRTUAL_ROW_PAINTER]: {
                title: "Virtual Row / Column Painter",
                desc: "You unlocked the <strong>Virtual Row / Column Painter</strong> for the wires layer. It paints a whole row or column selected by the color signal direction.",
            },
            [ROS_REWARD_DIFFUSER]: {
                title: "Diffuser",
                desc: "You unlocked the <strong>Diffuser</strong>. It mixes each row or column with the next original row or column in the machine direction.",
            },
            [ROS_REWARD_VIRTUAL_DIFFUSER]: {
                title: "Virtual Diffuser",
                desc: "You unlocked the <strong>Virtual Diffuser</strong> for the wires layer. It diffuses shape signal colors in the machine direction.",
            },
            [ROS_REWARD_COLOR_ANALYZER]: {
                title: "Color Analyzer",
                desc: "You unlocked the <strong>Color Analyzer</strong>. It reads the color of the top-left cell of a 16-cell shape signal.",
            },
        },
    });
    mod.modInterface.registerTranslations("zh-CN", {
        storyRewards: {
            [shapez.enumHubGoalRewards.reward_cutter_and_trash]:{
                title:"垃圾桶",
                desc:"您解锁了<strong>垃圾桶</strong>。它可以清除错误染色或不需要的图形。",
            },
            [ROS_REWARD_CYCLIC_SHIFTER]: {
                title: "循环移位器",
                desc: "您解锁了<strong>循环移位器</strong>。它可以沿机器方向对 16 格图形的整行或整列进行循环移位。",
            },
            [ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER]: {
                title: "模拟循环移位器",
                desc: "您解锁了电路层的<strong>模拟循环移位器</strong>。它可以沿机器方向对图形信号进行循环移位。",
            },
            [ROS_REWARD_ROW_PAINTER]: {
                title: "行列上色器",
                desc: "您解锁了<strong>行列上色器</strong>及其镜像变体。它们可以按颜色输入方向为整行或整列上色。",
            },
            [ROS_REWARD_DOUBLE_PAINTER]: {
                title: "双面上色器",
                desc: "您解锁了<strong>双面上色器</strong>变体。它可以同时为颜色输入方向上的首尾两行或两列上色。",
            },
            [ROS_REWARD_VIRTUAL_ROW_PAINTER]: {
                title: "模拟行列上色器",
                desc: "您解锁了电路层的<strong>模拟行列上色器</strong>。它可以按颜色信号方向为整行或整列上色。",
            },
            [ROS_REWARD_DIFFUSER]: {
                title: "扩散器",
                desc: "您解锁了<strong>扩散器</strong>。它可以把每行或每列与机器方向上的相邻原行或原列混合颜色。",
            },
            [ROS_REWARD_VIRTUAL_DIFFUSER]: {
                title: "模拟扩散器",
                desc: "您解锁了电路层的<strong>模拟扩散器</strong>。它可以沿机器方向扩散图形信号的颜色。",
            },
            [ROS_REWARD_COLOR_ANALYZER]: {
                title: "颜色分析器",
                desc: "您解锁了<strong>颜色分析器</strong>。它可以读取 16 格图形信号左上角小格的颜色。",
            },
        },
    });
}

/**
 * 随机选取自由模式可用颜色集合（红绿蓝三原色）。
 * 关卡数 2 mod 4：1 色；0 mod 4：3 色；奇数：2 色（等概率排除一种）。
 * @param {*} rng
 * @param {number} level
 * @returns {Array<string>} enumColors 中的颜色名
 */
function rosChooseFreeplayColors(rng, level) {
    const basicColors = [
        shapez.enumColors.red,
        shapez.enumColors.green,
        shapez.enumColors.blue,
    ];
    if (level % 4 === 0) {
        return basicColors.slice();
    }
    if (level % 2 === 0) {
        // 2 mod 4：等概率从三种基本颜色中选一种。
        return [basicColors[rng.nextIntRange(0, basicColors.length)]];
    }
    // 奇数：等概率排除一种，即等概率得到三种颜色对之一。
    const excludedIndex = rng.nextIntRange(0, basicColors.length);
    return basicColors.filter((_color, index) => index !== excludedIndex);
}

/**
 * 随机选择自由模式单关操作次数。
 * 2 mod 4：8/16 等概率；0 mod 4：8/16/24/32 等概率；
 * 奇数：8(1/4)、16(1/2)、24(1/4)。
 * @param {*} rng
 * @param {number} level
 * @returns {number}
 */
function rosChooseFreeplayOperationCount(rng, level) {
    if (level % 4 === 0) {
        const choices = [8, 16, 24, 32];
        return choices[rng.nextIntRange(0, choices.length)];
    }
    if (level % 2 === 0) {
        return rng.next() < 0.5 ? 8 : 16;
    }
    const roll = rng.next();
    if (roll < 0.25) {
        return 8;
    }
    if (roll < 0.75) {
        return 16;
    }
    return 24;
}

/**
 * 从全无色 u16 出发，按题目给定的概率逐次应用颜色/移动操作，得到最终颜色数组。
 * 无意义操作序列也照常执行，不做去重/抵消。
 * @param {*} rng
 * @param {number} level
 * @returns {Array<string>}
 */
function rosGenerateFreeplayColors(rng, level) {
    const palette = rosChooseFreeplayColors(rng, level);
    const operationCount = rosChooseFreeplayOperationCount(rng, level);
    const directions = [
        shapez.enumDirection.top,
        shapez.enumDirection.right,
        shapez.enumDirection.bottom,
        shapez.enumDirection.left,
    ];

    let colors = new Array(ROS_GRID16_QUADRANT_COUNT).fill(shapez.enumColors.uncolored);

    for (let operation = 0; operation < operationCount; ++operation) {
        // 4.1 等概率选取方向，然后 1/4 上色、3/4 移动。
        const direction = directions[rng.nextIntRange(0, directions.length)];
        if (rng.next() < 0.25) {
            // 4.2 上色：1/4 双面、3/4 单面，并从本关颜色集合等概率选色。
            const doubleFace = rng.next() < 0.25;
            const color = palette[rng.nextIntRange(0, palette.length)];
            colors = rosPaintLineColors(colors, direction, color, doubleFace);
        } else {
            // 4.3 移动：1/4 扩散、3/4 循环移位。
            if (rng.next() < 0.25) {
                colors = rosDiffuseColors(colors, direction);
            } else {
                colors = rosCyclicShiftColors(colors, direction);
            }
        }
    }
    return colors;
}

/**
 * HubGoals.computeFreeplayShape 的新实现：种子沿用原版 root.map.seed + "/" + level，
 * 生成后转换成 16 位颜色短码并把 ShapeDefinition 注册进管理器。
 * @param {*} hubGoals HubGoals 实例（this）
 * @param {number} level
 */
function rosComputeFreeplayShape(hubGoals, level) {
    const rng = new shapez.RandomNumberGenerator(hubGoals.root.map.seed + "/" + level);
    const colors = rosGenerateFreeplayColors(rng, level);
    let key = "";
    for (let index = 0; index < ROS_GRID16_QUADRANT_COUNT; ++index) {
        key += shapez.enumColorToShortcode[colors[index]];
    }
    return hubGoals.root.shapeDefinitionMgr.registerOrReturnHandle(
        shapez.ShapeDefinition.fromShortKey(key)
    );
}

/**
 * HubGoals 扩展：
 * - computeFreeplayShape 换成上述新随机算法；
 * - computeNextGoal 在原版方法执行后，如果处于数组长度之外的自由模式，就把需求强制改为
 *   16 个/秒（throughputOnly=true），不随自由模式关卡数变化。
 */
const ROS_LEVEL_HUB_GOALS_EXTENSION = ({ $old }) => ({
    computeFreeplayShape(level) {
        return rosComputeFreeplayShape(this, level);
    },

    isFreePlay() {
        // “超出数组长度的关卡”才属于自由模式；数组最后一项仍然是正常的解锁关。
        return this.level > this.root.gameMode.getLevelDefinitions().length;
    },

    computeNextGoal() {
        $old.computeNextGoal.call(this);
        const levels = this.root.gameMode.getLevelDefinitions();
        if (this.level > levels.length) {
            this.currentGoal.required = 16;
            this.currentGoal.throughputOnly = true;
            this.currentGoal.reward = shapez.enumHubGoalRewards.no_reward_freeplay;
        }
    },
});

/**
 * 蓝图消耗图形：单独用 ROS_BLUEPRINT_SHAPE 覆盖 GameMode.getBlueprintShapeKey。
 */
const ROS_LEVEL_GAME_MODE_EXTENSION = () => ({
    getBlueprintShapeKey() {
        return ROS_BLUEPRINT_SHAPE;
    },
});

/**
 * 安装关卡与自由模式改动。此时 modInterface / shapez.signals 已就绪，
 * 关卡缓存与 HubGoals 尚未创建；关卡数组通过官方 modifyLevelDefinitions 信号替换，
 * 同时 reward、解锁映射、HubGoals 方法在首次游戏前都已注册完毕。
 * @param {Mod} mod
 */
function installRosLevelsAndFreeplaySupport(mod) {
    const modInterface = mod.modInterface;

    // ---------- 新奖励枚举 ----------
    shapez.enumHubGoalRewards[ROS_REWARD_CYCLIC_SHIFTER] = ROS_REWARD_CYCLIC_SHIFTER;
    shapez.enumHubGoalRewards[ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER] =
        ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER;
    shapez.enumHubGoalRewards[ROS_REWARD_ROW_PAINTER] = ROS_REWARD_ROW_PAINTER;
    shapez.enumHubGoalRewards[ROS_REWARD_DOUBLE_PAINTER] = ROS_REWARD_DOUBLE_PAINTER;
    shapez.enumHubGoalRewards[ROS_REWARD_VIRTUAL_ROW_PAINTER] =
        ROS_REWARD_VIRTUAL_ROW_PAINTER;
    shapez.enumHubGoalRewards[ROS_REWARD_DIFFUSER] = ROS_REWARD_DIFFUSER;
    shapez.enumHubGoalRewards[ROS_REWARD_VIRTUAL_DIFFUSER] = ROS_REWARD_VIRTUAL_DIFFUSER;
    shapez.enumHubGoalRewards[ROS_REWARD_COLOR_ANALYZER] = ROS_REWARD_COLOR_ANALYZER;

    // 解锁通知面板用到的“图标内容”映射；每个奖励只显示它实际解锁的内容。
    if (shapez.enumHubGoalRewardsToContentUnlocked) {
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_CYCLIC_SHIFTER] = [
            [MetaCyclicShifterBuilding, shapez.defaultBuildingVariant],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_VIRTUAL_CYCLIC_SHIFTER] = [
            [shapez.MetaVirtualProcessorBuilding, ROS_VIRTUAL_CYCLIC_SHIFTER],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_ROW_PAINTER] = [
            [MetaRowPainterBuilding, shapez.defaultBuildingVariant],
            [MetaRowPainterBuilding, ROS_ROW_PAINTER_VARIANT_MIRRORED],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_DOUBLE_PAINTER] = [
            [MetaRowPainterBuilding, ROS_ROW_PAINTER_VARIANT_DOUBLE],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_VIRTUAL_ROW_PAINTER] = [
            [shapez.MetaVirtualProcessorBuilding, ROS_VIRTUAL_ROW_PAINTER],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_DIFFUSER] = [
            [MetaDiffuserBuilding, shapez.defaultBuildingVariant],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_VIRTUAL_DIFFUSER] = [
            [shapez.MetaVirtualProcessorBuilding, ROS_VIRTUAL_DIFFUSER],
        ];
        shapez.enumHubGoalRewardsToContentUnlocked[ROS_REWARD_COLOR_ANALYZER] = [
            [MetaColorAnalyzerBuilding, shapez.defaultBuildingVariant],
        ];
    }

    rosRegisterRoSLevelRewardTranslations(mod);

    // ---------- 关卡数组替换 ----------
    if (mod.signals && mod.signals.modifyLevelDefinitions) {
        mod.signals.modifyLevelDefinitions.add(levels => {
            rosApplyRoSLevelDefinitions(levels);
        });
    }

    // ---------- 蓝图图形 ----------
    if (shapez.GameMode) {
        modInterface.extendClass(shapez.GameMode, ROS_LEVEL_GAME_MODE_EXTENSION);
    }

    // ---------- 自由模式随机目标与固定 16/s 速度目标 ----------
    if (shapez.HubGoals) {
        modInterface.extendClass(shapez.HubGoals, ROS_LEVEL_HUB_GOALS_EXTENSION);
    }
}

// 在已有 Mod.init 包装链（原始初始化 + 机器/矿物）最后追加关卡与自由模式安装。
const rosLevelsOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosLevelsOriginalModInit.call(this);
    installRosLevelsAndFreeplaySupport(this);
};

// ============================================================================
// 以下为新增代码：四个升级项的数组化等级表
//
// 四个数组分别是：
//   ROS_UPGRADE_BELT_TIERS           —— belt 升级（传送带速度）
//   ROS_UPGRADE_MINER_TIERS          —— miner 升级（开采速度）
//   ROS_UPGRADE_CYCLIC_SHIFTER_TIERS —— 循环移位器升级（影响循环移位器速度）
//   ROS_UPGRADE_ROW_PAINTING_TIERS   —— 行列上色升级（影响行列/双面上色器和扩散器速度）
//
// 数组每一项就是该升级的一级，结构：
//   {
//       required: [{ shape: "需求图形的短码", amount: 数量 }, ...],
//       improvement: 0.5, // “速度奖励”：加到 upgradeImprovements 这个倍率上的增量
//   }
// 说明：
//   * 游戏速度倍率从 1 开始，每解锁一级就累加该级 improvement；例如 0.5 让倍率从
//     1.0 → 1.5，连续两级 0.5 后是 2.0。描述文字中的 <currentMult>/<newMult>
//     由 HUDShop 使用该累计值自动生成。
//   * 最大等级严格等于数组长度，不额外生成、不补占位项。想增加/降低等级上限，
//     直接向对应数组追加/删除项即可；HubGoals.canUnlockUpgrade 会在
//     currentLevel >= tiers.length 时停止升级。
//   * belt 与 miner 的前 7 级照搬原版固定等级（包含原版对前序需求的累加与
//     findNiceIntegerValue 取整后的完整 required 列表），improvement 依次为
//     [0.5, 0.5, 1, 1, 2, 1, 1]；不再带入原版自动无限填充的后续等级，也不使用
//     原版待准备图形（preparementShape/finalGameShape）之后的无限升级。
//   * cyclicShifter 与 rowPainting 保留此前的一级占位：required 为空、improvement=1，
//     之后按测试直接改数组内容/追加条目即可。
//   * 数组中的 required 是这一级的完整需求列表（游戏不会再自动累加前一级需求），
//     因此可以自由增删每个需求图形/数量；无需改原版 generateUpgrades 的进度代码。
// ============================================================================

shapez.globalConfig.minerSpeedItemsPerSecond = shapez.globalConfig.beltSpeedItemsPerSecond / 4;

/**
 * belt 升级的逐级定义。当前保留原版前 7 级（非中国特殊图形分支）的完整需求与速度奖励；
 * 数组长度 = 最大等级 7，不额外填充。
 */
const ROS_UPGRADE_BELT_TIERS = [
    // 1级：原版 CuCuCuCu ×30；速度奖励 +0.5。
    {
        required: [{ shape: "CuCuCuCu", amount: 30 }],
        improvement: 0.5,
    },
    // 2级：原版需求累计 CuCuCuCu ×75、--CuCu-- ×500；速度奖励 +0.5。
    {
        required: [
            { shape: "CuCuCuCu", amount: 75 },
            { shape: "--CuCu--", amount: 500 },
        ],
        improvement: 0.5,
    },
    // 3级：沿用原版取整后的累计需求；速度奖励 +1。
    {
        required: [
            { shape: "CuCuCuCu", amount: 180 },
            { shape: "--CuCu--", amount: 1200 },
            { shape: "CpCpCpCp", amount: 1000 },
        ],
        improvement: 1,
    },
    // 4级：原版固定等级第 4 级的完整需求；速度奖励 +1。
    {
        required: [
            { shape: "CuCuCuCu", amount: 440 },
            { shape: "--CuCu--", amount: 3000 },
            { shape: "CpCpCpCp", amount: 2500 },
            { shape: "SrSrSrSr:CyCyCyCy", amount: 6000 },
        ],
        improvement: 1,
    },
    // 5级：原版固定等级第 5 级的完整需求；速度奖励 +2。
    {
        required: [
            { shape: "CuCuCuCu", amount: 1100 },
            { shape: "--CuCu--", amount: 7000 },
            { shape: "CpCpCpCp", amount: 6000 },
            { shape: "SrSrSrSr:CyCyCyCy", amount: 15000 },
            { shape: "SrSrSrSr:CyCyCyCy:SwSwSwSw", amount: 25000 },
        ],
        improvement: 2,
    },
    // 6级：原版 preparementShape ×25000；速度奖励 +1。
    {
        required: [{ shape: "CpRpCp--:SwSwSwSw", amount: 25000 }],
        improvement: 1,
    },
    // 7级：原版 preparementShape ×25000 + finalGameShape ×50000；速度奖励 +1。数组到此结束。
    {
        required: [
            { shape: "CpRpCp--:SwSwSwSw", amount: 25000 },
            { shape: "RuCw--Cw:----Ru--", amount: 50000 },
        ],
        improvement: 1,
    },
];

/**
 * miner 升级的逐级定义。当前保留原版前 7 级的完整需求与速度奖励；
 * 数组长度 = 最大等级 7，不额外填充。
 */
const ROS_UPGRADE_MINER_TIERS = [
    // 1级：原版 RuRuRuRu ×300；速度奖励 +0.5。
    {
        required: [{ shape: "RuRuRuRu", amount: 300 }],
        improvement: 0.5,
    },
    // 2级：原版累计需求 RuRuRuRu ×740、Cu------ ×800；速度奖励 +0.5。
    {
        required: [
            { shape: "RuRuRuRu", amount: 740 },
            { shape: "Cu------", amount: 800 },
        ],
        improvement: 0.5,
    },
    // 3级：原版累计需求取整结果；速度奖励 +1。
    {
        required: [
            { shape: "RuRuRuRu", amount: 1800 },
            { shape: "Cu------", amount: 2000 },
            { shape: "ScScScSc", amount: 3500 },
        ],
        improvement: 1,
    },
    // 4级：原版第 4 级完整需求；速度奖励 +1。
    {
        required: [
            { shape: "RuRuRuRu", amount: 4500 },
            { shape: "Cu------", amount: 5000 },
            { shape: "ScScScSc", amount: 8000 },
            { shape: "CwCwCwCw:WbWbWbWb", amount: 23000 },
        ],
        improvement: 1,
    },
    // 5级：原版第 5 级完整需求（非中国特殊图形分支）；速度奖励 +2。
    {
        required: [
            { shape: "RuRuRuRu", amount: 11000 },
            { shape: "Cu------", amount: 12000 },
            { shape: "ScScScSc", amount: 20000 },
            { shape: "CwCwCwCw:WbWbWbWb", amount: 50000 },
            { shape: "CbRbRbCb:CwCwCwCw:WbWbWbWb", amount: 50000 },
        ],
        improvement: 2,
    },
    // 6级：原版 preparementShape ×25000；速度奖励 +1。
    {
        required: [{ shape: "CpRpCp--:SwSwSwSw", amount: 25000 }],
        improvement: 1,
    },
    // 7级：原版 preparementShape ×25000 + finalGameShape ×50000；速度奖励 +1。数组到此结束。
    {
        required: [
            { shape: "CpRpCp--:SwSwSwSw", amount: 25000 },
            { shape: "RuCw--Cw:----Ru--", amount: 50000 },
        ],
        improvement: 1,
    },
];

/**
 * 循环移位器升级 cyclicShifter 的逐级定义。
 * 当前只有 1 级占位：无需求图形，速度奖励 +1（循环移位器速度倍率从 1 变 2）。
 * 直接追加对象即可增加等级上限。
 */
const ROS_UPGRADE_CYCLIC_SHIFTER_TIERS = [
    {
        required: [],
        improvement: 1,
    },
];

/**
 * 行列上色升级 rowPainting 的逐级定义（同时影响行列上色器、双面上色器、扩散器速度）。
 * 当前只有 1 级占位：无需求图形，速度奖励 +1。直接追加对象即可增加等级上限。
 */
const ROS_UPGRADE_ROW_PAINTING_TIERS = [
    {
        required: [{shape:"gccgubbugccggggg",amount:100}],
        improvement: 1,
    },
];

/**
 * 四个升级数组的索引；就是最终写入 getUpgrades() 的四个升级键。
 */
const ROS_UPGRADE_TIER_ARRAYS = {
    belt: ROS_UPGRADE_BELT_TIERS,
    miner: ROS_UPGRADE_MINER_TIERS,
    [ROS_UPGRADE_CYCLIC_SHIFTER]: ROS_UPGRADE_CYCLIC_SHIFTER_TIERS,
    [ROS_UPGRADE_ROW_PAINTING]: ROS_UPGRADE_ROW_PAINTING_TIERS,
};

/**
 * 深拷贝一组数组等级为游戏运行用的 tiers，避免游戏/商店持有数组字面量引用。
 * @param {Array} tiers
 */
function rosCloneUpgradeTiers(tiers) {
    return tiers.map(tier => ({
        ...tier,
        required: tier.required.map(requirement => ({ ...requirement })),
    }));
}

/**
 * 用四个升级数组整体替换 upgrades 中对应四项的等级表。
 * 这是 getUpgrades() 的唯一四项来源：数组有多长，最大等级就是多长，不额外填充。
 * @param {Object} upgrades
 */
function rosApplyConfiguredUpgradeArrays(upgrades) {
    if (!upgrades) {
        return upgrades;
    }
    for (const upgradeId in ROS_UPGRADE_TIER_ARRAYS) {
        upgrades[upgradeId] = rosCloneUpgradeTiers(ROS_UPGRADE_TIER_ARRAYS[upgradeId]);
    }
    return upgrades;
}

/**
 * HubGoals.deserialize 的包装：旧存档里 belt/miner 的等级可能高于新数组长度，
 * 原版 deserialize 在累加 improvement 时会直接读取 tiers[i] 并越界报错。
 * 这里在调用旧方法前克隆存档数据，仅把四个升级项的等级裁剪到各自数组长度。
 */
const ROS_UPGRADE_HUB_GOALS_EXTENSION = ({ $old }) => ({
    deserialize(data, root) {
        if (!data || !data.upgradeLevels || typeof data.upgradeLevels !== "object") {
            return $old.deserialize.call(this, data, root);
        }
        const patchedData = {
            ...data,
            upgradeLevels: { ...data.upgradeLevels },
        };
        for (const upgradeId in ROS_UPGRADE_TIER_ARRAYS) {
            const maxLevel = ROS_UPGRADE_TIER_ARRAYS[upgradeId].length;
            const savedLevel = patchedData.upgradeLevels[upgradeId];
            if (typeof savedLevel === "number" && savedLevel > maxLevel) {
                patchedData.upgradeLevels[upgradeId] = maxLevel;
            }
        }
        return $old.deserialize.call(this, patchedData, root);
    },
});

/**
 * 在 Mod.init 链末尾安装升级等级存档裁剪包装。四个数组已在加载脚本时构造好，
 * 此时尚未读档；原版及前面扩展的 HubGoals 方法保留，只额外包一层反序列化。
 */
function installRoSUpgradeArraysSupport(mod) {
    if (shapez.HubGoals) {
        mod.modInterface.extendClass(shapez.HubGoals, ROS_UPGRADE_HUB_GOALS_EXTENSION);
    }
}

// 在已有 Mod.init 包装链（原始初始化 + 前面的机器/矿物/关卡）之后追加升级数组安装。
const rosUpgradeArraysOriginalModInit = Mod.prototype.init;
Mod.prototype.init = function () {
    rosUpgradeArraysOriginalModInit.call(this);
    installRoSUpgradeArraysSupport(this);
};

shapez.THIRDPARTY_URLS.shapeViewer="https://chat.deepseek.com/";

// 原版 res/ui/building_icons/painter.png 的 data URI；由构建时嵌入，详见上方精灵说明。
const ROS_ORIGINAL_PAINTER_ICON_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAALUGlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNS42LWMxNDUgNzkuMTYzNDk5LCAyMDE4LzA4LzEzLTE2OjQwOjIyICAgICAgICAiPiA8cmRmOlJERiB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiPiA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczp4bXA9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC8iIHhtbG5zOmRjPSJodHRwOi8vcHVybC5vcmcvZGMvZWxlbWVudHMvMS4xLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtbG5zOnN0UmVmPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VSZWYjIiB4bWxuczpwaG90b3Nob3A9Imh0dHA6Ly9ucy5hZG9iZS5jb20vcGhvdG9zaG9wLzEuMC8iIHhtbG5zOnRpZmY9Imh0dHA6Ly9ucy5hZG9iZS5jb20vdGlmZi8xLjAvIiB4bWxuczpleGlmPSJodHRwOi8vbnMuYWRvYmUuY29tL2V4aWYvMS4wLyIgeG1wOkNyZWF0b3JUb29sPSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHhtcDpDcmVhdGVEYXRlPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiB4bXA6TWV0YWRhdGFEYXRlPSIyMDIwLTA5LTE5VDE0OjM5OjI0KzAyOjAwIiB4bXA6TW9kaWZ5RGF0ZT0iMjAyMC0wOS0xOVQxNDozOToyNCswMjowMCIgZGM6Zm9ybWF0PSJpbWFnZS9wbmciIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6YmE3YzZkYWYtMTgwNC1hZTQ2LTgyNTEtNDU1Y2MzZTE2M2MwIiB4bXBNTTpEb2N1bWVudElEPSJhZG9iZTpkb2NpZDpwaG90b3Nob3A6OWFmNWFlODYtODRjNC05NzRkLTg4ODItNGZhMjE4NGE4MzA3IiB4bXBNTTpPcmlnaW5hbERvY3VtZW50SUQ9InhtcC5kaWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiB0aWZmOk9yaWVudGF0aW9uPSIxIiB0aWZmOlhSZXNvbHV0aW9uPSI3MjAwMDAvMTAwMDAiIHRpZmY6WVJlc29sdXRpb249IjcyMDAwMC8xMDAwMCIgdGlmZjpSZXNvbHV0aW9uVW5pdD0iMiIgZXhpZjpDb2xvclNwYWNlPSI2NTUzNSIgZXhpZjpQaXhlbFhEaW1lbnNpb249IjEyOCIgZXhpZjpQaXhlbFlEaW1lbnNpb249IjEyOCI+IDx4bXBNTTpIaXN0b3J5PiA8cmRmOlNlcT4gPHJkZjpsaSBzdEV2dDphY3Rpb249ImNyZWF0ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6NThhMWU5MWYtMGY2YS1kMjQ0LWE1MzAtNDZlZGExMzgzODRiIiBzdEV2dDp3aGVuPSIyMDIwLTA1LTE4VDIwOjIwOjEyKzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiLz4gPHJkZjpsaSBzdEV2dDphY3Rpb249InNhdmVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOjJmODk5Yzk2LTkxY2ItOWI0Yi04OGY3LWIyMGQ3MDUzMzBlNiIgc3RFdnQ6d2hlbj0iMjAyMC0wNS0xOFQyMDoyMjoxNCswMjowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiBzdEV2dDpjaGFuZ2VkPSIvIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJzYXZlZCIgc3RFdnQ6aW5zdGFuY2VJRD0ieG1wLmlpZDo5N2U0ZWYwOS1lMDJhLTdmNDQtODZhMC05MDExMTIwNDFkNjIiIHN0RXZ0OndoZW49IjIwMjAtMDktMTlUMTQ6Mzk6MjQrMDI6MDAiIHN0RXZ0OnNvZnR3YXJlQWdlbnQ9IkFkb2JlIFBob3Rvc2hvcCBDQyAyMDE5IChXaW5kb3dzKSIgc3RFdnQ6Y2hhbmdlZD0iLyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0iY29udmVydGVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJmcm9tIGFwcGxpY2F0aW9uL3ZuZC5hZG9iZS5waG90b3Nob3AgdG8gaW1hZ2UvcG5nIi8+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJkZXJpdmVkIiBzdEV2dDpwYXJhbWV0ZXJzPSJjb252ZXJ0ZWQgZnJvbSBhcHBsaWNhdGlvbi92bmQuYWRvYmUucGhvdG9zaG9wIHRvIGltYWdlL3BuZyIvPiA8cmRmOmxpIHN0RXZ0OmFjdGlvbj0ic2F2ZWQiIHN0RXZ0Omluc3RhbmNlSUQ9InhtcC5paWQ6YmE3YzZkYWYtMTgwNC1hZTQ2LTgyNTEtNDU1Y2MzZTE2M2MwIiBzdEV2dDp3aGVuPSIyMDIwLTA5LTE5VDE0OjM5OjI0KzAyOjAwIiBzdEV2dDpzb2Z0d2FyZUFnZW50PSJBZG9iZSBQaG90b3Nob3AgQ0MgMjAxOSAoV2luZG93cykiIHN0RXZ0OmNoYW5nZWQ9Ii8iLz4gPC9yZGY6U2VxPiA8L3htcE1NOkhpc3Rvcnk+IDx4bXBNTTpEZXJpdmVkRnJvbSBzdFJlZjppbnN0YW5jZUlEPSJ4bXAuaWlkOjk3ZTRlZjA5LWUwMmEtN2Y0NC04NmEwLTkwMTExMjA0MWQ2MiIgc3RSZWY6ZG9jdW1lbnRJRD0iYWRvYmU6ZG9jaWQ6cGhvdG9zaG9wOmRhNjYyYjUwLThkMDktODE0OS1hNTRmLTg1MmZjNjE2ZGY2MCIgc3RSZWY6b3JpZ2luYWxEb2N1bWVudElEPSJ4bXAuZGlkOjU4YTFlOTFmLTBmNmEtZDI0NC1hNTMwLTQ2ZWRhMTM4Mzg0YiIvPiA8cGhvdG9zaG9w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";

const 颜色分析器教程="data:image/webp;base64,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";

const 颜色分析器="data:image/png;base64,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";

const 颜色分析器蓝图=颜色分析器;

const 移位器="data:image/png;base64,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";

const 移位器蓝图=移位器;

const 移位器教程="data:image/webp;base64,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";

const 实体移位器="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwHAAAACXBIWXMAAAsTAAALEwEAmpwYAAABMmVYSWZNTQAqAAAACAAHARIAAwAAAAEAAQAAARoABQAAAAEAAABiARsABQAAAAEAAABqASgAAwAAAAEAAgAAATEAAgAAACEAAAByATIAAgAAABQAAACTh2kABAAAAAEAAACoAAAAAAAK/IAAACcQAAr8gAAAJxBBZG9iZSBQaG90b3Nob3AgMjMuMCAoTWFjaW50b3NoKQAyMDIyOjAxOjE4IDA5OjM2OjMzAAAAA6ABAAMAAAAB//8AAKACAAQAAAABAAAAwKADAAQAAAABAAAAwAAAAAAAAAAGAQMAAwAAAAEABgAAARoABQAAAAEAAAEiARsABQAAAAEAAAEqASgAAwAAAAEAAgAAAgEABAAAAAEAAAEyAgIABAAAAAEAAAAAAAAAAAAAAEgAAAABAAAASAAAAAGXkI0iAAAeFElEQVR4nO2dZ3BUWXbHT+eggJBIEhIwBAkQWcDADMzMTmbYrfIk75Y9u/aGWoeyx19c/uDv/mJXubxre127tTtjb7Rr02SGMOwMOQoBEkkiSmQQQqEldfT935ZAdN/7utVqtaS+51f1qlXvdb9+r3X/9517zr3n2IlhDMZODGMwLADGaFgAjNGwABijYQEwRuMkJqd857tvF4iXjWLbMLBViq1NbHsGtt0//tH3e4jJCTZicoJo+PPFy1+L7dtiK7Z4a5fYfiK2HwghNBMzqmRdAOIfvYwe9m6rxTZTbH5imOETENtVsR2hgSek6BROUBbJigBEo0dDf0tsr4mtihhm9GgV2+/Etk2I4RMaISMSgGj4syn+WP8HYpjc888UNxUvU4ZkLADR+P9EvPwXWduzDDPadIrtr4QIfkkZ4KAMEI0fvT4Gah5iho/dQZ6ZNeRbsIa8j60g17TZZHO4KNp9jygWI2ZYoA2+vqrucXf90YM7aZgMWwCi8f+NePkPYjLC7imgwrqXyT2zmuy+QrK5PPLVNaWSXFNnUfh2K8UiIWKGzcZMRDAsE0g0/j8VLz+3eo/T6aSahQtp/vwFVF5eTkVFReRyucgUbly/Tu+88xPlMZvo+QvXfIUcRZO1n4+Ip0D34Y+ECMLK43/+zW9RRUUFmUAoFKKuri66Ln7TlpZmOnvmDIXD4VQfe0uYQ7+gNElbAKLxzxEvcEEVKU9ks9GqVatow8anqKCggEzl3XffoevXrimP+WrWkadqUapTUH/rGeo9u195bMaMGfStb3+HDOXW1k+3TKuvrxeWotZURBzlL4QIfkVpkLYJJB4v/yhevqQ65vV56atf/RrVrV5DbrebTGXP7t3U1NioPOYqmykFkA7OSVMo0nmHooHOpGPd3d3ydfbs2WQgBbAsZs2aRc3N53RPA4wJnhft9ZfCHLqf6oRpCUD0/nXi5X9Ux3x+H7311jdo5syZZDJo+Nu2bVUeg51fuPJFsjnTNwVdkysoeKNF2ETJ/+QrVy7T5NJSmjZtGplISUkJrV//xIkjRw5P14jAK7agEMCOVOdKdzLc11U7Yfa8+uprxv4jBrl/v4O2bNmiPe5f9CTZPMMLhts8Pvk5HZ9u+YQ6OjrIYJa9+tprsg1q+EvRcc+iFKQrgD9S7YTNP2fOY2Q6+/bto2CwX3nMXbFAujkzAV4hd0W18lgwGKR9e/eSyaDtraqDcUKqAcEkigdpLUkpAKGi5eIl6T8Ibw8GvKZz/PhxOiYGZSrsviLyVT9OI8FX87g8j4qGhmN0vKGBTOall16+Kdqi7jGwIdXn03kCKE9SXVNjtLcH3L17V5oiSsSj2V/71LDsfuVpHE55HuFDVR7/9NMt8joMZvq8efPwqnoKPCk6cEtPZ+YCqK4m09n52Q6KRCLKY945y8hZkp2xEc6D86nA9+/YsZ1M5vU33oSDpl9z2HK2QjoCWKXaCX+0yRw+fFi44tTT9R3FZeSdu4KyCc7nKJ6qPHa+pYUOHTpEBvME6Rd3WUbO0hFApWpnUZG5c+CuiUDXdp3LU5gsBbVPa02WjBEmVcGSp+T5VezYvo2uXm0jQ4EPXvnDiIDYiAWg9N+ZNL0hEa3dL/DOX0P2gkk0Gtj9xeRbsFZ73MoVm+dkvOCKF8UPk927dtGNGzeUx1xlleSpWkijibuyhlxT1GuObt28SV98/jkx6cMCGAaI9u7evUt5zOb2kn9xSq9bVsD34PtU7N27hxo10zGYZFgAaZJetNdHuUCKbZFebBwlfoQRu0EZQs+61yLaWy2jtrnENbWK3DNrlMcQJcbEPEZSaHWQBZAGiLY2HDumPCajvTUji/Zmiq96rRwYqzhx4riIFJsdJR4A3hptLIAFkAIZ7f1UY/oMRnsdY5NfLO5ytYgSC1Pozp07xBCmLChNIRZAChBl1Ud7l2ct2pspjklTyfvYcuWxaDQq4gNmR4mHoPTbswAsOCyiq4iyqnAUTxHR2eU0HoAAnJPUQrxw4byIEh8kRo4Fkp4CLAANV69epe0iuqpCmh5LRiHamykPTDF1cBJPgVNNTcQkT5hjAWiwivYiGqsbfI4Vdn+RHBTrgAu3szPlCkHjYAEo2PXFF3RTRFVVIAqLaOx4BKlWdO7Y/v4+Onr0KDGPwgJIAKbCnj1qH3ouo72ZgoCc3a0OyO3ft4+amjhKPBQWwBBgIlhHe/VTEMYLuD7fYqso8RYR1WZTaBAWwBBgIsBUUBE3LyZG4mtkmfNUqifl9ff3Uz2bQg9gAQzhzJkzyv1yGnL12ER7MyU+UFdPyz595jQxcVgAA7S1tdG99nblMf/ijWMW7c0Yh0NEiTdKF2kiHffuUWtrKzEsgAe0tl5R7ndNmzPm0d5MQZQY16+ijQUgYQEMoOsR3eXzaSLjLp+n3K8TvGlwlcgB7momjTkKSmgi4/Crr9/wVCoP4CfAALpF/tH+iV2xVHf9Jic1GAoLYICqKrWLs+9CA6ZV0oREXLe8fgW6+zUNNoEG0DWI8L3r1HXoA/JULZZ5eUaa6W0QVIXREe3tppEQC4co0nmb+ltPyYIbKlgAcVgAA6BBlJRMpo6O5AaDRhQ4nd1EtCXPf1N7rHPvr2k0KS6eRDMrK4lhE+gBLrebNm7cSCawZs0aCoe5DhlgAQxh6bJltHLlSspnFtfWyhpuoVBYu8jfJFgACWx6ZTM98eSTlI/U1dXRM888rHLV29srxskRMhkeAyhAI6msrKLDhw/RxQsXaKKDmlp4us2ePeeR/agzFwgEqLCwiEyFBaBh/vz5crsn581ckZFiVH/EbMpEULFQV7UQZT6zBUrOpgMKFU6fPp3KyyuovKJcDnp1hMMRYQ4FyeUys7ghCyAFkydPltuyZfoF8D09PbKmrYof/Gf2aop//Rt/RqMBEmmxAJiMiUYmth0djUzQQF8W4EFwFrDZJ/bPONGvfySwALKA1+slm40mJLhuXL+psAmUBVAxE54UDJCRRU43IM4m9hH22qiv63Q4yO3xkMORVr30vIQFkCXQiPz+jAuVDJviYp7NmQ1YAKMAAkxwnV7Icgzh4sULwrVZLkyW3NQhMAEWQJaA+YNGf/LESTp9+hSNBls+iWerQ3wCFdKrqmaRx+MhJnNYACOk/e5dajjeQKeaTuUs9WBLS4vcEOBaXLuYVixfQaVlZcQMHxZAhqBkEvIIIYN0ZIziABDcgf375TWsWbtWzvWZNGliL+HMNSyADECxPGSQGy+zKSFACKH+aD1t2rSJapcsISY9WADDoL29nXZ+toPOnTs3rM/ZnG5ylkwnR1GpTFblSFFHGKnOo4H7FOlqp3DHTYqFg5QOEOT7778nxyDPPvc8lZaWEmMNCyBNThw/LkslhcPhtN6P2mFISYLawSimMZxI2SOpTERMIdJ5h0J32yh4/TxFe1NProNA4YF6+eVNtGz5+CjiMV5hAaQBKi7u2vVF6jeKRu6e/hi5KxfFK7ZkIzoszokEV/FSSCspfP8WBdtOU/Dmxfh8Zg0Q6kcffSjGCZ20wZCVbpnAAkjBJx9/TA0Nx6zfhIZfvoC8c5aObuEMIShkqcPmnbuS+i6dFE+FZkshQLgQwSubNxOTDAvAgt/+9jd0VpMwdxD0zP6a9cLMya0bEkLzL35SZoEOnN1Pkfu3te+FgHv7eun1198g5lF4MpyGVI3fZneQr2YdFa3enPPGPxR8N64B14Jr0oF7wT0xj8JPAAVbPvnYsvGj9y1Y9iw5CidTuoTutFHoxnkKiwFtrL+XYtHwo6aLMKNsdifZPH7pLUKOf+fkcrJ7C1KfXHzWUyXGHZNnUM+JncKD1Kl8G+4J94Z1z0wcFkACGPAeO6a3+Z2l5bLxw7VpBZJbhW5fof62MwMNMsUMUSyrjIQoJtyfcIGGMMgV2IUgXDPmysRcqcQAQRat+Qr1nNxJ4fbryvfg3pAWkQfGcVgAQ4Cr08rb45o+hwpqn8ZcZO17YIsjI1sqL026RPsD1H+5UW7O0gpZCdLqyWNzualwxYvU0/SFENEl5Xtwj0XFxbScXaQ8BhgEQS74+XXIxr/kGW3jh3++98x+6jr8EQVvXMhK408k3H6Nug68J3r4P1As2Kd/o7hGXCuuWQfKwHKGaBbAAz7bsV0b5IItLnt+TTALAaqu/b+X5k4uQM+O9Im6Hl4irhXXjGtXgekTO3d+RqbDAhA0NjZSc3Oz8pgc8C5/VtvzI/tyoGmXGNTmdkJcLBKWT4Leswf02avxJBDXrotNNIuIMeY1mYzxY4COjg5tVXi4Fa0GvIGTn8dt/TRwlkRElDgivDth4eWJksMfFeeNH4uJB08kYKdIl114i5zinA4Kd6S3TLG/9bQYNHeRf9mXlHXMcO24h25hmkE0iWBSX2VVpbGzSI0XAEqGIi+OCu8C/YCz59h2OT/HCpszRr55QfLOC5GzWP+EsAl9Od0RKRJPVTy/ULjTQX3nXdR73i0EYj2nAtfRU7+VCla9pBQB7sE7f3X8aZEAJtBhWvezzz5HJmK0CYRBINIfqnCWzNDW2kXPb9n4RXv1Vwep7CtdVLiyz7Lx68Bn8FmcA+dKNa8Ic4RwXTpzCPfiFFFrFVhP0G7ogNhoARxvaFAvZrHZybdwnbLRwea3Mntg3pS+0E2Fq3qFD3/kniCcA+fCOXFuK0J3Wqm3WS1oDIp9C9crB/L4DRoaGshEjBUAFq43NqkHgKgMqTJ94O3pu6APknkqwlT6Yrfw12d/QIxzlr7ULb/DCowJQrcuKY85isq0VS/xW+A3MQ1jBYAF7N2qxLWi9/fOWZa0O+7n36c9n3d2iCZtDIhA1OjlBMKYAt/hnWNd3CJwaq+cbqFC3pst+d+O38LE0qnGCgBRXxWYz2/3J2dh7m89o/SiAM/MMBWvEw3ONvoJsfAdxY/3yu/UgRVkvS1HlMfgEnVrAmTHG9S/ST5jpACQE1+3rBGTyhKR0xuuqM0l2OXF6wO5afyDQATiO63GBMHrLdoCeZhXpKK5+Zz8bUzCSAHoqsKjKLZD4SkJ3jivfD8GyZNEQ4RpkmukOSSFp39P/0V1jy5XmGkKgOt+m3zFSAHoqr64hPmTCGZ19redVb7fvyA4KgPedMF3SxephuDNS9qSq6p7BflQEWc4GPoEUA/2XGUzk/YhKwPFkk0N9MD+WosJaTnCv7jP4gkU0z69VPcKTBsIGyeAvr4+un07efkgpgzI7A0JhG6qe0REeLPh5x8puAZci47QDfX1415VUzzw2+A3MgXjBNCmsXGRt0cVJAppFpZgesN4wepaIj0d6lQqSI+Oe1bQZtA4wDgB3Lx1U7kfyxATQT4eUszyxJydTKY3jBa4FlyTjvC9G8r9qnsGut8oHzFOAHfvqOe8IGNbItL+V4BZneMNq2uKdKV/z0D3G+Ujxgmg/V67cr9DMWc+rEk14ipLLztcLrG6pohmkbxDs07g7t07ZArGTYfu6lQ3BpsnecF5VNjPKhzF46+qotU16bJEqO4ZZLO28XjHuCeAqtA1sDldSfuwIF2F3Tf+BGB1Tbrkuqp7BviNQsH0EvJOdIwTgG7xi6oxIE2JCru63YwpVtekuw+dAFD0u3+cpH4fbXhNsAnowhWaxTMo+BcOR8as8EcuMU4Abrd6fW8snNxL2hzqHjI6fkIAD9BdE0q2Rm3qf7PuyeByxe8bT4J8xzgB6IrKqQSArGwqor3j72ezuqYoZswp8hSp7hm4XPFOIhxmAeQdRZr6urH+nqR9ds2MyUjn+PvZdNcUi4nm7y2ksKI3jwXVi2b8/ngZ1kg4N0W/xxLjBFA6WR39VPnKdYvIQ3fHn/dYd03RaEwugokoPEG6+MCkkrjw0fTTrYgzUTFOAGVT1KnMkZA2Ed1cGeTtGW/orikqBrpY3xwTr7GEQa3qnsHkyQ/XQ0fzfCBsnACmT1M3ahSkS0TODlVkhEPSKuTtGS/gWnSJtGACyXJNREleHdU9gyllD2fFRqLjL+aRTYwTQGVVlXJ/fN5/sr3rKq1Qvr/vwvgJBuiuBb0/zB8U7AOyJsEg4l51c53KK8qHnIOfAHmF1+ulqVOTbXtES+XszwRc0+cqz9Pb4haR4mxUwRsZsaBNXosKmC/uaQ9XfkWH9Oa4V1WEGBXn3W6P8jP5iJGBsKqqWcr9obtXk/bF1wkk/0xIVxg45aWxpqfJq02dGBW9/CNLH4c84VT3CirKH80mzV6gPOSxuepeXS4fTPh/232F5KmsUb4/cM5N4faxGwuE7znkNaiAve8sm/lIVZkHjTmmX+if2Dnkefs39QmgHgdg1iRybCbinjFPfSLROO7v96dMXjsa4Dvv7/NrpznAdvfMXqI8hnvUzRAdav8D29hbeaOKkQLw+/20cNEi5bGgosgF0oh4ZtUq34+U5p370RBz2FLEd+E78d3KaxK9v2PqbOH+fDTmYRtozUFNIY958+aLMZLv0c9QfivA2MlwS5cuU+5H4lvk208ECbNUqcdB/1UndR705UYEaPziu/CdOoTvh3xzVyYfEAJAz69L7luzsEb5mXzGWAHADCpWTYsQfvO+SyeSdsOV6Fv4hPZ8fZdcdH+vb1TNIWn2iO/Ad+nAlAdv9VqyuX1Jx+wipiHvTZHmBVNEKsorFJ9hAeQlcIcuXqw2a4LXm5VBInf5PPKqetYB+ttc1L61UA5Osw3OiXPjO7TvCYfJIcYrrqlqL1cMvf/1FuWxhTU15FZMFLTbx1/UO5sYvR5g+YoVcu57EsL1ITNBK1wg3rkrZAJdHbDL27cVUne9T/roRwrOgXPhnDqbH8Dnb5s0nXzzVmlOFKO+5sPKe8JvsLhWPWB22PO7iRgtgDIR9Fmzdq3yGBbE66o++pc+Q66yStISi7tI73xYRN0NXhF0Gn4vis/gsziHdHVauCMRrIr6S8i/eIP4j6q/K3SjhaJd6sXu+A2Ki4qUx+yO/H4CGF8jrK6ujuqP1staWYn0tRyRZUYdhcnTogtWvkA9J/6gLUYBYiERLDvjkdtoFcmDuzNWNJUKFm/UDtIj3e0UvHScHIoBLaK+K1esVM75wbudzvxuIsYLANURN23aRO+//17SMVmK9MROKlr7ZWUawYJlX5IVY1A2KRVyAh0a9Vk3ZQtp80+fR36YPRpTRdYKOLWXnBpvDu7dJ9zCqnSIDqfjges0X+E1wYLaJUtoQXW18himDPcc36ldP4tBsb/2KVlSNZeEozHy1Kwj34LV2saPrHaBpt1kC6kXvlSLe8a96xIFOJ3jcPV/lmEBDIAyoQ6NvRu+d516mnZp5wXAO1S0/lVtVclsgiBXTAx2C9Z8WXh7ZuvfKFydgTP7KSKivqr7wrrf555/Qa77jWrMH9366XyCBTAABsQvb3pFezwkgkc9jV9onwTxOMF6Kly9eWACWnZNB9nwC0rJu+JF8i3aQDaXxUQ89Pyn91Ho9pUHC9wTefnlTXLhiy4TNMwfe557gIDxY4ChLF++nDo779PuXbuUxyGC7lC/tP111eOdJdPkFp3fJRsgimvoVl6lAj1zzCkG0FOqyFdR/cjENh2w+QOndsuEuFjcrrLhn376GVq6bJk0fXSpT4ZOic5nWAAJbNz4lKyYeOyYuhxquP0adR36SIjgWaV3aBA8ETB/aHAOUeh2K/WLABvcqzEhIlvCQhNYVzH0uKLB2/yTyCG8T+6S6Wk1+kGQCh02f7S3U9rvqh585cqV9OSGDXJmaF+femwA378J5g9gASjY9MpmCgR66exZdRwAPXr34Q/JO3913O5Pw1Pimlolt2g4RMG+LNfjFY05eK1ZeqRiQljo+VWNv6Zmobw30BsIyAXzKjzesV/nkCt4DKDh9TfeEA2mRnscLtLesweo+8jH2vTjKuyiZ/b4C7NmX8PH392wjXpbDsuBL3puXePHPQHk/gxqkl5hwGxK7w9YABa8/sabtGLFCsv3wKSBSYRBZ7Svh9LBBhPDV0gud+Y9bbS/h3rPHaTu+q0ianxXmjxouCqbH/cw2Pjh9dGZPvjkYE4gU2ATKAWvbP6ynCmpGxhLRM8bvHpWTqJzT59L7pk18UwMVpaROOYQDdYhvDThkBiMCtMolsb620jnbWHutFBQRKBlpFb02A6L6Qobn3pKjmsAAmeBQI92lRcmwzkcZjUJFkAaoAEVF0+iT7d8Yp0wVjRgzLbEhkGwu3w+uaZUkqOoTD9OQK0u4XHBhrw90t0ZDcd986KlQhQwc8Lt1yl06yLFxFMGJo5bCMcqSgtRwK0LzxbANOkei8aP9/t8ZvX+gAWQJmhIlZWVtHPnZ9SsqTI/FBSmi0+TOCZdps7JM6QQUKAa4nAUJyfosolGiB49dPMaxYRHB2MLuDMHszfIf5YrdXQWUW0E9hDbALD5YfboGj+EVFCQvrcpn2ABDAM0qDff/GNqbGyUT4NgmkUk0IARE8A2SMnz39S+v+fkHygTMAZAr79kSXxqM1ydvb0BcZ36JLd4iKDxmxD0UsECyAA0MDwN6o8epQMH9tN4YN269bSqro5KBvJ6Qpx9vb0yNYqO+KDXn/czPq1gAWQIGtqzzz1HS5YupZMnTlBTUyN1d3dTLiksLKTa2iUyqjttWjz9YUgMqPv6+lMWt0DPj8Y/mArdVFgAIwQN77nnn5fR1dbWK9R4spFOnz5Fo8miRYuF8JbIHD5Y2onGjjk96PXTyeQ2aPOb3PMPwr9AlkBDXLCgWm4v9rxEV65cppbmZjp58iRli9dee51mCtML3prIgMeos7NzWOkLHQ77gM2f3yu90oUFMAqggaGXXrhwUVYFMKO8XDb6TEwtOb3Z45Z5f/J9kctwYAGMIuOlocHHjwivaUGudOBfJI9BTh+YZqZMbc4EFkAe4nQ6ZKM3aVJbprAA8gAYWjBznC6XdjYoo4YFMEHBXCD7wEQ4uDN5YJsZLIAJit/QuTvZhp+VjNGwABijYQEwRsMCYIyGBcAYDQuAMRoWAGM0LADGaFgAjNGwABijYQEwRsMCYIyGBcAYDQuAMRoWAGM0LADGaFgAjNGwABijYQEwRsMCYIyGBcAYDQuAMRoWAGM0LADGaFgAjNGwABijYQEwRsMCYIwmHQEEVDtDoRAxzHggFov1UYakI4A21c6urk5imPFANBq9Jl7CqmOlpWWW1QDTEUC9aueNGzeIYcYDwWDwkHgOKAVQXFxiWQIgHQHsUe1sPtdMDDMe+OTjj75GZFMWQrt2rS1o9dmMBXD27Bnq6ekhhhlLhPlz+/z58/jTlnwscjAY7I9ZfT6lAH78o+8fFy9XEveHw2Has2c3McxYsn37tqmiLSobudh/INXn0y2R9Hux/V3izvqjR6mmZiHNmTOHGDVVVVXU2tqatL9jx7s0HMrLy4l5lEuXLsk2SIreX3iGOttaL7+T6hzpxgF+ptopvoTe+/3v6NatW8SoqaqaRdmgvKKCmIdEIuEmtD20QRWhUPDdnZ992pbqPGkJQJhBkNm/qI4FAgH6+c9/SpcvXyImmUrxBMgG/AR4CNra9773b7VoeyrS7f2Bg9JkVd3jcPt8W2xJo22MBxpPnpRiwD+KCzQ/pLS0lCLRiNIMSpe6utVUu2TJI/tQAd40YrHonW3btvq3bd1K4VBY/R6KdfX0dP/9hx/85qDicG/ijrQFUH/0YIcQAQbDr+nec/3aNTp65AjduXsHI3BZv9aFeraGF26eM+exjEWAxv/4unVJ+00QADrW+/c76OLFC7Rv3z764P33/VfbrK2aQHf32//7y3d/qzmcJIBhV1f+znff/lvx8n1iRh1hx8LNpzzm8Zj3BEiFcHn+60//+4f/ZPGW9sQdaT8BBhFPgkPiSXBb/LmZmFElHNbPt8LTlXlIGo0fZG4CDUWI4LAQQYv48wVSjAmY7CA8HdpjLIA4sPlh9vziZz/+YRpvT5o0l5EAgBDBSSGCX4k/0U09SUzWYQFYI3r9f2+9fOntD97/9f403t4ttkjizmGPAVSIccFq8fIWxQfI2fH7MdTfr5/la+oYQLg4rwrT8EPhcfz81//30+3D+Og9fDxxZ1YEMBQhhuXiZcPABmHMFJuPmGHDAoj1iQZ/PRKJHhMOgQPCI3Tgow9+00TDB5PW+lUHsi4ADUVicxHD5B6Y6F26gxmPATK4CETHeAkmk2ssV27lSgAA87KdOf5OxlzQ6aLxW06HznVjhAgQ2YEQcmV+MeYBmz+QzhvHqhHiezEmgFkEEdqJBcFkBnp4dKpwcaKDDVGKXn8o3OgYo+FBKWM0LADGaP4fBYwzZv1k5F8AAAAASUVORK5CYII=";

const 实体移位器蓝图=实体移位器;

const 实体移位器教程=实体移位器;

const 双面上色器="data:image/png;base64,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";

const 双面上色器蓝图=双面上色器;

const 双面上色器教程=双面上色器;

const 模拟扩散器 = "data:image/png;base64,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";

const 扩散器="data:image/png;base64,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";