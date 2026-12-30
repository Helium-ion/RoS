/**
 * 警告：此文件代码由人类编写，未经 AI Agent 审查，可能存在严重错误或低效实现。
 *
 * Warning: This file's code was written by humans and hasn't
 * been reviewed by an AI agent, so it might have serious
 * errors or inefficient implementations.
 */
#include <iostream>
#include <algorithm>
#include <unordered_set>
#include <queue>
#include <utility>
#include <fstream>
#include ".hpp"

int main(){
    ::std::ios::sync_with_stdio(false);

    ::std::ofstream p{},t{};
    p.open("./.!",::std::ios::out|::std::ios::binary);
    t.open("./.+",::std::ios::out|::std::ios::binary);
    ::std::unordered_set<shape> s{};
    ::std::queue<::std::pair<int,shape>> q{};
    q.emplace(0,0_z);
    int v0{}/*,c{}*/;
    auto vs=0_z;
    while(!q.empty()){
        auto const [u,x]=q.front();
        q.pop();
        if(u>v0){
            v0=u;
            vs=x;
        };
        auto v=u+1;
        if(v>MAX_STEP){
            x.sout(t);
            // if(c++<10000){
            //     x.fout()<<x.Shape<<"\n\n"<<::std::flush;
            // };
            continue;
        };
        for(auto const f:shape::standard_operation_handlers){
            auto y=x;
            (y.*f)();
            if(s.contains(y)){
                continue;
            };
            s.insert(y);
        #ifdef EXPORT_PATH
            y.sout(p);
            x.sout(p);
        #endif
            q.emplace(v,y);
        };
    };

    p.close();
    t.close();
    vs.fout()<<v0<<'\n';
    ::std::cin>>::std::ws;
    return 0;
};