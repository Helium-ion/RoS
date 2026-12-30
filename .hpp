/**
 * 警告：此文件代码由人类编写，未经 AI Agent 审查，可能存在严重错误或低效实现。
 *
 * Warning: This file's code was written by humans and hasn't
 * been reviewed by an AI agent, so it might have serious
 * errors or inefficient implementations.
 */
#pragma once
#include <iostream>
#include <string_view>
#include <cstdint>
#include <type_traits>


inline namespace shapez{
    struct shape{
        using shape_t=::std::uint_least64_t;
        static_assert(sizeof(shape_t)*8>=4*4*3);

        static constexpr shape_t shape_mask{0b111'111'111'111'111'111'111'111'111'111'111'111'111'111'111'111u};
        static constexpr shape_t mask{0b111u};
        static constexpr shape_t masku{0b111'111'111'111'111'111'111'111'111'111'111'111u};
        static constexpr shape_t maskd{0b111'111'111'111'111'111'111'111'111'111'111'111'000'000'000'000u};
        static constexpr shape_t maskl{0b000'111'111'111'000'111'111'111'000'111'111'111'000'111'111'111u};
        static constexpr shape_t maskr{0b111'111'111'000'111'111'111'000'111'111'111'000'111'111'111'000u};

        static constexpr shape_t color_u{};
        static constexpr shape_t color_r{0b001u};
        static constexpr shape_t color_g{0b010u};
        static constexpr shape_t color_b{0b100u};
        static constexpr shape_t color_y{0b011u};
        static constexpr shape_t color_p{0b101u};
        static constexpr shape_t color_c{0b110u};
        static constexpr shape_t color_w{0b111u};

        shape_t Shape{};

        [[nodiscard("construction")]] consteval shape() noexcept=default;

        [[nodiscard("construction")]] constexpr explicit shape(::std::convertible_to<shape_t> auto const &shape) noexcept{
            Shape=static_cast<shape_t>(shape)&shape_mask;
        };

        [[nodiscard("construction")]] constexpr explicit shape(::std::string_view const shape) noexcept
        pre(shape.size()==16){
            for(int i{};i<16;++i){
                Shape|=[x=shape[i]]{
                    switch(x){
                        case 'r':
                            return color_r;
                        case 'g':
                            return color_g;
                        case 'b':
                            return color_b;
                        case 'y':
                            return color_y;
                        case 'm':
                            [[fallthrough]];
                        case 'p':
                            return color_p;
                        case 'c':
                            return color_c;
                        case 'w':
                            return color_w;
                        default:
                            return color_u;
                    };
                }()<<i*3;
            };
        };

        [[nodiscard("operator shape_t")]] constexpr operator shape_t() const noexcept{
            return Shape;
        };

        [[nodiscard("serialize")]] constexpr ::std::string to_string() const noexcept{
            static constexpr auto colors="urgybpcw";
            char shape_string[]="uuuuuuuuuuuuuuuu";
            int ptr{};
            auto shape=Shape;
            while(shape){
                shape_string[ptr++]=colors[shape&mask];
                shape>>=3;
            };
            return shape_string;
        };

    private:
        static constexpr char const *format_colors[]{
            "\x1B[90m",
            "\x1B[31m",
            "\x1B[32m",
            "\x1B[33m",
            "\x1B[34m",
            "\x1B[35m",
            "\x1B[36m",
            "\x1B[37m"
        };

    public:
        template<typename T=::std::ostream>
        requires requires{
            {::std::declval<T &>()<<""}->::std::convertible_to<T &>;
        }
        T &fout(T &os=::std::cout) const noexcept(noexcept(os<<"")){
            auto shape=Shape;
            for(auto i=4;i--;){
                for(int _{};_<4;++_){
                    os<<format_colors[shape&mask]<<"*";
                    shape>>=3;
                };
                if(i){
                    os<<"\n";
                };
            };
            return os<<"\x1B[0m\n";
        };

        ::std::ofstream &sout(::std::ofstream &ofs) const noexcept(noexcept(ofs.write("",0))){
            ofs.write(reinterpret_cast<char const *>(::std::addressof(Shape)),sizeof Shape);
            return ofs;
        };

        constexpr void shr() noexcept{
            Shape=(Shape&maskl)<<3|(Shape&(shape_mask^maskl))>>9;
        };

        constexpr void shl() noexcept{
            Shape=(Shape&maskr)>>3|(Shape&(shape_mask^maskr))<<9;
        };

        constexpr void shd() noexcept{
            Shape=(Shape&masku)<<12|(Shape&(shape_mask^masku))>>36;
        };

        constexpr void shu() noexcept{
            Shape=(Shape&maskd)>>12|(Shape&(shape_mask^maskd))<<36;
        };

        constexpr void fxr() noexcept{
            Shape|=(Shape&maskl)<<3;
        };

        constexpr void fxl() noexcept{
            Shape|=(Shape&maskr)>>3;
        };

        constexpr void fxd() noexcept{
            Shape|=(Shape&masku)<<12;
        };

        constexpr void fxu() noexcept{
            Shape|=(Shape&maskd)>>12;
        };

        constexpr void pnu(shape_t const color) noexcept{
            Shape&=maskd;
            Shape|=color;
            Shape|=color<<3;
            Shape|=color<<6;
            Shape|=color<<9;
        };

        constexpr void pnd(shape_t const color) noexcept{
            Shape&=masku;
            Shape|=color<<36;
            Shape|=color<<39;
            Shape|=color<<42;
            Shape|=color<<45;
        };

        constexpr void pnl(shape_t const color) noexcept{
            Shape&=maskr;
            Shape|=color;
            Shape|=color<<12;
            Shape|=color<<24;
            Shape|=color<<36;
        };

        constexpr void pnr(shape_t const color) noexcept{
            Shape&=maskl;
            Shape|=color<<9;
            Shape|=color<<21;
            Shape|=color<<33;
            Shape|=color<<45;
        };

        constexpr void pnx(shape_t const color) noexcept{
            this->pnu(color);
            this->pnd(color);
        };

        constexpr void pny(shape_t const color) noexcept{
            this->pnl(color);
            this->pnr(color);
        };

    private:
        template<void (shape::*f)(shape_t) noexcept,shape_t x>
        constexpr void wrapper() noexcept{
            (this->*f)(x);
        };

    public:
        static constexpr auto standard_operation_handlers=[]<void (shape::*...operations)(shape_t) noexcept> consteval{
            return ::std::array{
                &shape::shl,
                &shape::shr,
                &shape::shd,
                &shape::shu,
                &shape::fxr,
                &shape::fxl,
                &shape::fxd,
                &shape::fxu,
            #ifdef USING_COLOR_R
                &shape::wrapper<operations,color_r>...,
            #endif
            #ifdef USING_COLOR_G
                &shape::wrapper<operations,color_g>...,
            #endif
            #ifdef USING_COLOR_B
                &shape::wrapper<operations,color_b>...
            #endif
            };
        }.operator()<&shape::pnl,&shape::pnr,&shape::pnd,&shape::pnu,&shape::pnx,&shape::pny>();
    };

    static_assert(::std::is_standard_layout_v<shape>);
    static_assert(::std::is_trivially_copyable_v<shape>);
    static_assert(::std::is_trivially_copy_assignable_v<shape>);

    inline namespace shapez_literals{
        [[nodiscard("literal")]] consteval shape::shape_t operator ""_zt(unsigned long long int const shape_t_literal) noexcept{
            return shape::shape_t{shape_t_literal};
        };

        [[nodiscard("literal")]] consteval shape operator ""_z(char const *shape_literal,::std::size_t const n) noexcept(noexcept(shape{""}))
        pre(n==16){
            return shape{::std::string_view(shape_literal,16)};
        };

        [[nodiscard("literal")]] consteval shape operator ""_z(unsigned long long int const shape_literal) noexcept(noexcept(shape{0ull})){
            return shape{shape_literal};
        };
    };
};

template<>
struct std::hash<shape>{
    ::std::size_t operator ()(shape const shape) const noexcept{
        return shape.Shape;
    };
};;
