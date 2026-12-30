cmake_minimum_required(VERSION 4.4)
project(RoS)

set(CMAKE_CXX_STANDARD 26)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/../")

add_compile_options(-fcontracts -fcontract-evaluation-semantic=ignore)

add_executable(RoS ./.cpp ./.hpp)

target_compile_definitions(RoS PUBLIC
        MAX_STEP=24
        EXPORT_PATH
#        USING_COLOR_R
        USING_COLOR_G
        USING_COLOR_B
)