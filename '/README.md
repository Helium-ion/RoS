## 这里用于生成一些复杂的图形，作为升级图形，给需要挑战的玩家。

---

### 如何使用
- 通过宏定义使用的颜色和最大步数。
- 如果定义`EXPORT_PATH`，会在`.!`中导出所有图形完整的制作路径。您可以使用[`.py`](./.py)解析。
- 您应该在[`CMakeLists.txt`](./CMakeLists.txt)中修改宏，而不是修改源文件。

### 注意事项
- 至多使用一种颜色时，共有 $226$ 个不同的图形（旋转、镜像视为不同）。您需要 $226\times 16=3616$ 字节空间（约 $3.53$ KiB）存储所有图形的完整制作路径——但文件的实际占用会稍大一点。
- 至多使用两种颜色时，共有 $2501064$ 个不同的图形（旋转、镜像、交换颜色视为不同）。您需要 $2501064\times 16=40017024$ 字节空间（约 $38.1$ MiB）存储所有图形的完整制作路径——但文件的实际占用会稍大一点。整个搜索和写入过程需要约 $3400$ 毫秒。
- 使用三种颜色时，未知。 如果您得到了结果，请一定要告诉我。
- 如果您使用更大的`shape_t`，可能会占用更多空间。

### 有趣的事
- 至多使用一种颜色时，制作任何图形不超过6步。  
  一个需要6步制作的图形为：  
  <font color="gray">██</font>
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="gray">██</font>  
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="red">██</font>  
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="red">██</font>  
  <font color="gray">██</font>
  <font color="red">██</font>
  <font color="red">██</font>
  <font color="gray">██</font>
- 至多使用两种颜色时，制作任何图形不超过24步——比三阶魔方多4步。  
  一个需要24步制作的图形为：  
  <font color="yellow">██</font>
  <font color="yellow">██</font>
  <font color="yellow">██</font>
  <font color="red">██</font>  
  <font color="yellow">██</font>
  <font color="green">██</font>
  <font color="yellow">██</font>
  <font color="grey">██</font>  
  <font color="red">██</font>
  <font color="yellow">██</font>
  <font color="yellow">██</font>
  <font color="red">██</font>  
  <font color="red">██</font>
  <font color="yellow">██</font>
  <font color="red">██</font>
  <font color="red">██</font>
- 使用三种颜色时，未知。如果您得到了结果，请一定要告诉我。

### 其他
- 由于`github`的限制，您无法在这里直接看到上面展示的图形的颜色。我并不想使用图片替代，如果有什么好的办法，可以告诉我。
- 您可以在[这里](https://github.com/Helium-ion/RoS-TMAM)找到部分处理好地构建产物，这包括使用不超过两种颜色时的全部图形和其制作路径。
- 最初，我希望导出图形文件的扩展名为`.?`，路径文件的扩展名为`.!`，这正好对应见到图形时的疑问和获得解答时的感叹。可惜的是，文件名不能含有`?`字符。我也考虑过使用倒问号（`¿`），但最终放弃了。
- 此目录名是为了惩罚惯于使用单引号的人。
- - > *没有任何理由使用由单引号（`'`）包裹的**字符串***
