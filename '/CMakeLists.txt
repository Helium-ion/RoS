cmake_minimum_required(VERSION 4.4)
project(RoS)

set(CMAKE_CXX_STANDARD 26)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR})

add_compile_options(-fcontracts -fcontract-evaluation-semantic=ignore)

add_executable(RoS .cpp .hpp)

# 到底是谁在用 CMake 这种重命名都搞不明白的构建系统生成工具。
# 我想要个就叫`.exe`的文件怎么这么难。

# 完美的 CMake 命令。
set_target_properties(RoS PROPERTIES
        RUNTIME_OUTPUT_NAME .exe
        SUFFIX ""
)

target_compile_definitions(RoS PUBLIC
        MAX_STEP=24

        USING_COLOR_R
        USING_COLOR_G
#        USING_COLOR_B

# 这可能在磁盘中写入数百 GiB 的数据。请谨慎行事。
#        EXPORT_PATH
)