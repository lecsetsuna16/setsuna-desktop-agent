// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/id/cubismid.ts
var CubismId = class _CubismId {
  /**
   * 内部で使用するCubismIdクラス生成メソッド
   *
   * @param id ID文字列
   * @return CubismId
   * @note 指定したID文字列からCubismIdを取得する際は
   *       CubismIdManager().getId(id)を使用してください
   */
  static createIdInternal(id) {
    return new _CubismId(id);
  }
  /**
   * ID名を取得する
   */
  getString() {
    return this._id;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isEqual(c) {
    if (typeof c === "string") {
      return this._id == c;
    } else if (c instanceof _CubismId) {
      return this._id == c._id;
    }
    return false;
  }
  /**
   * idを比較
   * @param c 比較するid
   * @return 同じならばtrue,異なっていればfalseを返す
   */
  isNotEqual(c) {
    if (typeof c == "string") {
      return !(this._id == c);
    } else if (c instanceof _CubismId) {
      return !(this._id == c._id);
    }
    return false;
  }
  /**
   * プライベートコンストラクタ
   *
   * @note ユーザーによる生成は許可しません
   */
  constructor(id) {
    this._id = id;
  }
  // ID名
};
var Live2DCubismFramework;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismId = CubismId;
})(Live2DCubismFramework || (Live2DCubismFramework = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/id/cubismidmanager.ts
var CubismIdManager = class {
  /**
   * コンストラクタ
   */
  constructor() {
    this._ids = new Array();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let i = 0; i < this._ids.length; ++i) {
      this._ids[i] = void 0;
    }
    this._ids = null;
  }
  /**
   * ID名をリストから登録
   *
   * @param ids ID名リスト
   * @param count IDの個数
   */
  registerIds(ids) {
    for (let i = 0; i < ids.length; i++) {
      this.registerId(ids[i]);
    }
  }
  /**
   * ID名を登録
   *
   * @param id ID名
   */
  registerId(id) {
    let result = null;
    if ("string" == typeof id) {
      if ((result = this.findId(id)) != null) {
        return result;
      }
      result = CubismId.createIdInternal(id);
      this._ids.push(result);
    } else {
      return this.registerId(id);
    }
    return result;
  }
  /**
   * ID名からIDを取得する
   *
   * @param id ID名
   */
  getId(id) {
    return this.registerId(id);
  }
  /**
   * ID名からIDの確認
   *
   * @return true 存在する
   * @return false 存在しない
   */
  isExist(id) {
    if ("string" == typeof id) {
      return this.findId(id) != null;
    }
    return this.isExist(id);
  }
  /**
   * ID名からIDを検索する。
   *
   * @param id ID名
   * @return 登録されているID。なければNULL。
   */
  findId(id) {
    for (let i = 0; i < this._ids.length; ++i) {
      if (this._ids[i].getString() == id) {
        return this._ids[i];
      }
    }
    return null;
  }
  // 登録されているIDのリスト
};
var Live2DCubismFramework2;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismIdManager = CubismIdManager;
})(Live2DCubismFramework2 || (Live2DCubismFramework2 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/math/cubismvector2.ts
var CubismVector2 = class _CubismVector2 {
  /**
   * コンストラクタ
   */
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.x = x == void 0 ? 0 : x;
    this.y = y == void 0 ? 0 : y;
  }
  /**
   * ベクトルの加算
   *
   * @param vector2 加算するベクトル値
   * @return 加算結果 ベクトル値
   */
  add(vector2) {
    const ret = new _CubismVector2(0, 0);
    ret.x = this.x + vector2.x;
    ret.y = this.y + vector2.y;
    return ret;
  }
  /**
   * ベクトルの減算
   *
   * @param vector2 減算するベクトル値
   * @return 減算結果 ベクトル値
   */
  substract(vector2) {
    const ret = new _CubismVector2(0, 0);
    ret.x = this.x - vector2.x;
    ret.y = this.y - vector2.y;
    return ret;
  }
  /**
   * ベクトルの乗算
   *
   * @param vector2 乗算するベクトル値
   * @return 乗算結果 ベクトル値
   */
  multiply(vector2) {
    const ret = new _CubismVector2(0, 0);
    ret.x = this.x * vector2.x;
    ret.y = this.y * vector2.y;
    return ret;
  }
  /**
   * ベクトルの乗算(スカラー)
   *
   * @param scalar 乗算するスカラー値
   * @return 乗算結果 ベクトル値
   */
  multiplyByScaler(scalar) {
    return this.multiply(new _CubismVector2(scalar, scalar));
  }
  /**
   * ベクトルの除算
   *
   * @param vector2 除算するベクトル値
   * @return 除算結果 ベクトル値
   */
  division(vector2) {
    const ret = new _CubismVector2(0, 0);
    ret.x = this.x / vector2.x;
    ret.y = this.y / vector2.y;
    return ret;
  }
  /**
   * ベクトルの除算(スカラー)
   *
   * @param scalar 除算するスカラー値
   * @return 除算結果 ベクトル値
   */
  divisionByScalar(scalar) {
    return this.division(new _CubismVector2(scalar, scalar));
  }
  /**
   * ベクトルの長さを取得する
   *
   * @return ベクトルの長さ
   */
  getLength() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  /**
   * ベクトルの距離の取得
   *
   * @param a 点
   * @return ベクトルの距離
   */
  getDistanceWith(a) {
    return Math.sqrt(
      (this.x - a.x) * (this.x - a.x) + (this.y - a.y) * (this.y - a.y)
    );
  }
  /**
   * ドット積の計算
   *
   * @param a 値
   * @return 結果
   */
  dot(a) {
    return this.x * a.x + this.y * a.y;
  }
  /**
   * 正規化の適用
   */
  normalize() {
    const length = Math.pow(this.x * this.x + this.y * this.y, 0.5);
    this.x = this.x / length;
    this.y = this.y / length;
  }
  /**
   * 等しさの確認（等しいか？）
   *
   * 値が等しいか？
   *
   * @param rhs 確認する値
   * @return true 値は等しい
   * @return false 値は等しくない
   */
  isEqual(rhs) {
    return this.x == rhs.x && this.y == rhs.y;
  }
  /**
   * 等しさの確認（等しくないか？）
   *
   * 値が等しくないか？
   *
   * @param rhs 確認する値
   * @return true 値は等しくない
   * @return false 値は等しい
   */
  isNotEqual(rhs) {
    return !this.isEqual(rhs);
  }
};
var Live2DCubismFramework3;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismVector2 = CubismVector2;
})(Live2DCubismFramework3 || (Live2DCubismFramework3 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/math/cubismmath.ts
var CubismMath = class _CubismMath {
  static {
    this.Epsilon = 1e-5;
  }
  /**
   * 第一引数の値を最小値と最大値の範囲に収めた値を返す
   *
   * @param value 収められる値
   * @param min   範囲の最小値
   * @param max   範囲の最大値
   * @return 最小値と最大値の範囲に収めた値
   */
  static range(value, min, max) {
    if (value < min) {
      value = min;
    } else if (value > max) {
      value = max;
    }
    return value;
  }
  /**
   * サイン関数の値を求める
   *
   * @param x 角度値（ラジアン）
   * @return サイン関数sin(x)の値
   */
  static sin(x) {
    return Math.sin(x);
  }
  /**
   * コサイン関数の値を求める
   *
   * @param x 角度値(ラジアン)
   * @return コサイン関数cos(x)の値
   */
  static cos(x) {
    return Math.cos(x);
  }
  /**
   * 値の絶対値を求める
   *
   * @param x 絶対値を求める値
   * @return 値の絶対値
   */
  static abs(x) {
    return Math.abs(x);
  }
  /**
   * 平方根(ルート)を求める
   * @param x -> 平方根を求める値
   * @return 値の平方根
   */
  static sqrt(x) {
    return Math.sqrt(x);
  }
  /**
   * 立方根を求める
   * @param x -> 立方根を求める値
   * @return 値の立方根
   */
  static cbrt(x) {
    if (x === 0) {
      return x;
    }
    let cx = x;
    const isNegativeNumber = cx < 0;
    if (isNegativeNumber) {
      cx = -cx;
    }
    let ret;
    if (cx === Infinity) {
      ret = Infinity;
    } else {
      ret = Math.exp(Math.log(cx) / 3);
      ret = (cx / (ret * ret) + 2 * ret) / 3;
    }
    return isNegativeNumber ? -ret : ret;
  }
  /**
   * イージング処理されたサインを求める
   * フェードイン・アウト時のイージングに利用できる
   *
   * @param value イージングを行う値
   * @return イージング処理されたサイン値
   */
  static getEasingSine(value) {
    if (value < 0) {
      return 0;
    } else if (value > 1) {
      return 1;
    }
    return 0.5 - 0.5 * this.cos(value * Math.PI);
  }
  /**
   * 大きい方の値を返す
   *
   * @param left 左辺の値
   * @param right 右辺の値
   * @return 大きい方の値
   */
  static max(left, right) {
    return left > right ? left : right;
  }
  /**
   * 小さい方の値を返す
   *
   * @param left  左辺の値
   * @param right 右辺の値
   * @return 小さい方の値
   */
  static min(left, right) {
    return left > right ? right : left;
  }
  static clamp(val, min, max) {
    if (val < min) {
      return min;
    } else if (max < val) {
      return max;
    }
    return val;
  }
  /**
   * 角度値をラジアン値に変換する
   *
   * @param degrees   角度値
   * @return 角度値から変換したラジアン値
   */
  static degreesToRadian(degrees) {
    return degrees / 180 * Math.PI;
  }
  /**
   * ラジアン値を角度値に変換する
   *
   * @param radian    ラジアン値
   * @return ラジアン値から変換した角度値
   */
  static radianToDegrees(radian) {
    return radian * 180 / Math.PI;
  }
  /**
   * ２つのベクトルからラジアン値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return ラジアン値から求めた方向ベクトル
   */
  static directionToRadian(from, to) {
    const q1 = Math.atan2(to.y, to.x);
    const q2 = Math.atan2(from.y, from.x);
    let ret = q1 - q2;
    while (ret < -Math.PI) {
      ret += Math.PI * 2;
    }
    while (ret > Math.PI) {
      ret -= Math.PI * 2;
    }
    return ret;
  }
  /**
   * ２つのベクトルから角度値を求める
   *
   * @param from  始点ベクトル
   * @param to    終点ベクトル
   * @return 角度値から求めた方向ベクトル
   */
  static directionToDegrees(from, to) {
    const radian = this.directionToRadian(from, to);
    let degree = this.radianToDegrees(radian);
    if (to.x - from.x > 0) {
      degree = -degree;
    }
    return degree;
  }
  /**
   * ラジアン値を方向ベクトルに変換する。
   *
   * @param totalAngle    ラジアン値
   * @return ラジアン値から変換した方向ベクトル
   */
  static radianToDirection(totalAngle) {
    const ret = new CubismVector2();
    ret.x = this.sin(totalAngle);
    ret.y = this.cos(totalAngle);
    return ret;
  }
  /**
   * 三次方程式の三次項の係数が0になったときに補欠的に二次方程式の解をもとめる。
   * a * x^2 + b * x + c = 0
   *
   * @param   a -> 二次項の係数値
   * @param   b -> 一次項の係数値
   * @param   c -> 定数項の値
   * @return  二次方程式の解
   */
  static quadraticEquation(a, b, c) {
    if (this.abs(a) < _CubismMath.Epsilon) {
      if (this.abs(b) < _CubismMath.Epsilon) {
        return -c;
      }
      return -c / b;
    }
    return -(b + this.sqrt(b * b - 4 * a * c)) / (2 * a);
  }
  /**
   * カルダノの公式によってベジェのt値に該当する３次方程式の解を求める。
   * 重解になったときには0.0～1.0の値になる解を返す。
   *
   * a * x^3 + b * x^2 + c * x + d = 0
   *
   * @param   a -> 三次項の係数値
   * @param   b -> 二次項の係数値
   * @param   c -> 一次項の係数値
   * @param   d -> 定数項の値
   * @return  0.0～1.0の間にある解
   */
  static cardanoAlgorithmForBezier(a, b, c, d) {
    if (this.abs(a) < _CubismMath.Epsilon) {
      return this.range(this.quadraticEquation(b, c, d), 0, 1);
    }
    const ba = b / a;
    const ca = c / a;
    const da = d / a;
    const p = (3 * ca - ba * ba) / 3;
    const p3 = p / 3;
    const q = (2 * ba * ba * ba - 9 * ba * ca + 27 * da) / 27;
    const q2 = q / 2;
    const discriminant = q2 * q2 + p3 * p3 * p3;
    const center2 = 0.5;
    const threshold = center2 + 0.01;
    if (discriminant < 0) {
      const mp3 = -p / 3;
      const mp33 = mp3 * mp3 * mp3;
      const r = this.sqrt(mp33);
      const t = -q / (2 * r);
      const cosphi = this.range(t, -1, 1);
      const phi = Math.acos(cosphi);
      const crtr = this.cbrt(r);
      const t1 = 2 * crtr;
      const root12 = t1 * this.cos(phi / 3) - ba / 3;
      if (this.abs(root12 - center2) < threshold) {
        return this.range(root12, 0, 1);
      }
      const root2 = t1 * this.cos((phi + 2 * Math.PI) / 3) - ba / 3;
      if (this.abs(root2 - center2) < threshold) {
        return this.range(root2, 0, 1);
      }
      const root3 = t1 * this.cos((phi + 4 * Math.PI) / 3) - ba / 3;
      return this.range(root3, 0, 1);
    }
    if (discriminant == 0) {
      let u12;
      if (q2 < 0) {
        u12 = this.cbrt(-q2);
      } else {
        u12 = -this.cbrt(q2);
      }
      const root12 = 2 * u12 - ba / 3;
      if (this.abs(root12 - center2) < threshold) {
        return this.range(root12, 0, 1);
      }
      const root2 = -u12 - ba / 3;
      return this.range(root2, 0, 1);
    }
    const sd = this.sqrt(discriminant);
    const u1 = this.cbrt(sd - q2);
    const v1 = this.cbrt(sd + q2);
    const root1 = u1 - v1 - ba / 3;
    return this.range(root1, 0, 1);
  }
  /**
   * 浮動小数点の余りを求める。
   *
   * @param dividend 被除数（割られる値）
   * @param divisor 除数（割る値）
   * @return 余り
   */
  static mod(dividend, divisor) {
    if (!isFinite(dividend) || divisor === 0 || isNaN(dividend) || isNaN(divisor)) {
      console.warn(
        `divided: ${dividend}, divisor: ${divisor} mod() returns 'NaN'.`
      );
      return NaN;
    }
    const absDividend = Math.abs(dividend);
    const absDivisor = Math.abs(divisor);
    let result = absDividend - Math.floor(absDividend / absDivisor) * absDivisor;
    result *= Math.sign(dividend);
    return result;
  }
  /**
   * コンストラクタ
   */
  constructor() {
  }
};
var Live2DCubismFramework4;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMath = CubismMath;
})(Live2DCubismFramework4 || (Live2DCubismFramework4 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/math/cubismmatrix44.ts
var CubismMatrix44 = class _CubismMatrix44 {
  /**
   * コンストラクタ
   */
  constructor() {
    this._tr = new Float32Array(16);
    this.loadIdentity();
  }
  /**
   * 受け取った２つの行列の乗算を行う。
   *
   * @param a 行列a
   * @param b 行列b
   *
   * @return 乗算結果の行列
   */
  static multiply(a, b, dst) {
    const c = new Float32Array([
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0
    ]);
    const n = 4;
    for (let i = 0; i < n; ++i) {
      for (let j = 0; j < n; ++j) {
        for (let k = 0; k < n; ++k) {
          c[j + i * 4] += a[k + i * 4] * b[j + k * 4];
        }
      }
    }
    for (let i = 0; i < 16; ++i) {
      dst[i] = c[i];
    }
  }
  /**
   * 単位行列に初期化する
   */
  loadIdentity() {
    const c = new Float32Array([
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ]);
    this.setMatrix(c);
  }
  /**
   * 行列を設定
   *
   * @param tr 16個の浮動小数点数で表される4x4の行列
   */
  setMatrix(tr) {
    for (let i = 0; i < 16; ++i) {
      this._tr[i] = tr[i];
    }
  }
  /**
   * 行列を浮動小数点数の配列で取得
   *
   * @return 16個の浮動小数点数で表される4x4の行列
   */
  getArray() {
    return this._tr;
  }
  /**
   * X軸の拡大率を取得
   *
   * @return X軸の拡大率
   */
  getScaleX() {
    return this._tr[0];
  }
  /**
   * Y軸の拡大率を取得する
   *
   * @return Y軸の拡大率
   */
  getScaleY() {
    return this._tr[5];
  }
  /**
   * X軸の移動量を取得
   *
   * @return X軸の移動量
   */
  getTranslateX() {
    return this._tr[12];
  }
  /**
   * Y軸の移動量を取得
   *
   * @return Y軸の移動量
   */
  getTranslateY() {
    return this._tr[13];
  }
  /**
   * X軸の値を現在の行列で計算
   *
   * @param src X軸の値
   *
   * @return 現在の行列で計算されたX軸の値
   */
  transformX(src) {
    return this._tr[0] * src + this._tr[12];
  }
  /**
   * Y軸の値を現在の行列で計算
   *
   * @param src Y軸の値
   *
   * @return 現在の行列で計算されたY軸の値
   */
  transformY(src) {
    return this._tr[5] * src + this._tr[13];
  }
  /**
   * X軸の値を現在の行列で逆計算
   */
  invertTransformX(src) {
    return (src - this._tr[12]) / this._tr[0];
  }
  /**
   * Y軸の値を現在の行列で逆計算
   */
  invertTransformY(src) {
    return (src - this._tr[13]) / this._tr[5];
  }
  /**
   * 現在の行列の位置を起点にして移動
   *
   * 現在の行列の位置を起点にして相対的に移動する。
   *
   * @param x X軸の移動量
   * @param y Y軸の移動量
   */
  translateRelative(x, y) {
    const tr1 = new Float32Array([
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      x,
      y,
      0,
      1
    ]);
    _CubismMatrix44.multiply(tr1, this._tr, this._tr);
  }
  /**
   * 現在の行列の位置を移動
   *
   * 現在の行列の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   * @param y y軸の移動量
   */
  translate(x, y) {
    this._tr[12] = x;
    this._tr[13] = y;
  }
  /**
   * 現在の行列のX軸の位置を指定した位置へ移動する
   *
   * @param x X軸の移動量
   */
  translateX(x) {
    this._tr[12] = x;
  }
  /**
   * 現在の行列のY軸の位置を指定した位置へ移動する
   *
   * @param y Y軸の移動量
   */
  translateY(y) {
    this._tr[13] = y;
  }
  /**
   * 現在の行列の拡大率を相対的に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scaleRelative(x, y) {
    const tr1 = new Float32Array([
      x,
      0,
      0,
      0,
      0,
      y,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    ]);
    _CubismMatrix44.multiply(tr1, this._tr, this._tr);
  }
  /**
   * 現在の行列の拡大率を指定した倍率に設定する
   *
   * @param x X軸の拡大率
   * @param y Y軸の拡大率
   */
  scale(x, y) {
    this._tr[0] = x;
    this._tr[5] = y;
  }
  /**
   * 引数で与えられた行列にこの行列を乗算する。
   * (引数で与えられた行列) * (この行列)
   *
   * @note 関数名と実際の計算内容に乖離があるため、今後計算順が修正される可能性があります。
   * @param m 行列
   */
  multiplyByMatrix(m) {
    _CubismMatrix44.multiply(m.getArray(), this._tr, this._tr);
  }
  /**
   * 現在の行列の逆行列を求める。
   *
   * @return 現在の行列で計算された逆行列の値を返す
   */
  getInvert() {
    const r00 = this._tr[0];
    const r10 = this._tr[1];
    const r20 = this._tr[2];
    const r01 = this._tr[4];
    const r11 = this._tr[5];
    const r21 = this._tr[6];
    const r02 = this._tr[8];
    const r12 = this._tr[9];
    const r22 = this._tr[10];
    const tx = this._tr[12];
    const ty = this._tr[13];
    const tz = this._tr[14];
    const det = r00 * (r11 * r22 - r12 * r21) - r01 * (r10 * r22 - r12 * r20) + r02 * (r10 * r21 - r11 * r20);
    const dst = new _CubismMatrix44();
    if (CubismMath.abs(det) < CubismMath.Epsilon) {
      dst.loadIdentity();
      return dst;
    }
    const invDet = 1 / det;
    const inv00 = (r11 * r22 - r12 * r21) * invDet;
    const inv01 = -(r01 * r22 - r02 * r21) * invDet;
    const inv02 = (r01 * r12 - r02 * r11) * invDet;
    const inv10 = -(r10 * r22 - r12 * r20) * invDet;
    const inv11 = (r00 * r22 - r02 * r20) * invDet;
    const inv12 = -(r00 * r12 - r02 * r10) * invDet;
    const inv20 = (r10 * r21 - r11 * r20) * invDet;
    const inv21 = -(r00 * r21 - r01 * r20) * invDet;
    const inv22 = (r00 * r11 - r01 * r10) * invDet;
    dst._tr[0] = inv00;
    dst._tr[1] = inv10;
    dst._tr[2] = inv20;
    dst._tr[3] = 0;
    dst._tr[4] = inv01;
    dst._tr[5] = inv11;
    dst._tr[6] = inv21;
    dst._tr[7] = 0;
    dst._tr[8] = inv02;
    dst._tr[9] = inv12;
    dst._tr[10] = inv22;
    dst._tr[11] = 0;
    dst._tr[12] = -(inv00 * tx + inv01 * ty + inv02 * tz);
    dst._tr[13] = -(inv10 * tx + inv11 * ty + inv12 * tz);
    dst._tr[14] = -(inv20 * tx + inv21 * ty + inv22 * tz);
    dst._tr[15] = 1;
    return dst;
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const cloneMatrix = new _CubismMatrix44();
    for (let i = 0; i < this._tr.length; i++) {
      cloneMatrix._tr[i] = this._tr[i];
    }
    return cloneMatrix;
  }
  // 4x4行列データ
};
var Live2DCubismFramework5;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMatrix44 = CubismMatrix44;
})(Live2DCubismFramework5 || (Live2DCubismFramework5 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/type/csmrectf.ts
var csmRect = class {
  /**
   * コンストラクタ
   * @param x 左端X座標
   * @param y 上端Y座標
   * @param w 幅
   * @param h 高さ
   */
  constructor(x, y, w2, h) {
    this.x = x;
    this.y = y;
    this.width = w2;
    this.height = h;
  }
  /**
   * 矩形中央のX座標を取得する
   */
  getCenterX() {
    return this.x + 0.5 * this.width;
  }
  /**
   * 矩形中央のY座標を取得する
   */
  getCenterY() {
    return this.y + 0.5 * this.height;
  }
  /**
   * 右側のX座標を取得する
   */
  getRight() {
    return this.x + this.width;
  }
  /**
   * 下端のY座標を取得する
   */
  getBottom() {
    return this.y + this.height;
  }
  /**
   * 矩形に値をセットする
   * @param r 矩形のインスタンス
   */
  setRect(r) {
    this.x = r.x;
    this.y = r.y;
    this.width = r.width;
    this.height = r.height;
  }
  /**
   * 矩形中央を軸にして縦横を拡縮する
   * @param w 幅方向に拡縮する量
   * @param h 高さ方向に拡縮する量
   */
  expand(w2, h) {
    this.x -= w2;
    this.y -= h;
    this.width += w2 * 2;
    this.height += h * 2;
  }
  // 高さ
};
var Live2DCubismFramework6;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.csmRect = csmRect;
})(Live2DCubismFramework6 || (Live2DCubismFramework6 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/cubismframeworkconfig.ts
var CSM_LOG_LEVEL_VERBOSE = 0;
var CSM_LOG_LEVEL_DEBUG = 1;
var CSM_LOG_LEVEL_INFO = 2;
var CSM_LOG_LEVEL_WARNING = 3;
var CSM_LOG_LEVEL_ERROR = 4;
var CSM_LOG_LEVEL = CSM_LOG_LEVEL_VERBOSE;

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/utils/cubismdebug.ts
var CubismLogPrint = (level, fmt, args) => {
  CubismDebug.print(level, "[CSM]" + fmt, args);
};
var CubismLogPrintIn = (level, fmt, args) => {
  CubismLogPrint(level, fmt + "\n", args);
};
var CSM_ASSERT = (expr) => {
  console.assert(expr);
};
var CubismLogVerbose;
var CubismLogDebug;
var CubismLogInfo;
var CubismLogWarning;
var CubismLogError;
if (CSM_LOG_LEVEL <= CSM_LOG_LEVEL_VERBOSE) {
  CubismLogVerbose = (fmt, ...args) => {
    CubismLogPrintIn(0 /* LogLevel_Verbose */, "[V]" + fmt, args);
  };
  CubismLogDebug = (fmt, ...args) => {
    CubismLogPrintIn(1 /* LogLevel_Debug */, "[D]" + fmt, args);
  };
  CubismLogInfo = (fmt, ...args) => {
    CubismLogPrintIn(2 /* LogLevel_Info */, "[I]" + fmt, args);
  };
  CubismLogWarning = (fmt, ...args) => {
    CubismLogPrintIn(3 /* LogLevel_Warning */, "[W]" + fmt, args);
  };
  CubismLogError = (fmt, ...args) => {
    CubismLogPrintIn(4 /* LogLevel_Error */, "[E]" + fmt, args);
  };
} else if (CSM_LOG_LEVEL == CSM_LOG_LEVEL_DEBUG) {
  CubismLogDebug = (fmt, ...args) => {
    CubismLogPrintIn(1 /* LogLevel_Debug */, "[D]" + fmt, args);
  };
  CubismLogInfo = (fmt, ...args) => {
    CubismLogPrintIn(2 /* LogLevel_Info */, "[I]" + fmt, args);
  };
  CubismLogWarning = (fmt, ...args) => {
    CubismLogPrintIn(3 /* LogLevel_Warning */, "[W]" + fmt, args);
  };
  CubismLogError = (fmt, ...args) => {
    CubismLogPrintIn(4 /* LogLevel_Error */, "[E]" + fmt, args);
  };
} else if (CSM_LOG_LEVEL == CSM_LOG_LEVEL_INFO) {
  CubismLogInfo = (fmt, ...args) => {
    CubismLogPrintIn(2 /* LogLevel_Info */, "[I]" + fmt, args);
  };
  CubismLogWarning = (fmt, ...args) => {
    CubismLogPrintIn(3 /* LogLevel_Warning */, "[W]" + fmt, args);
  };
  CubismLogError = (fmt, ...args) => {
    CubismLogPrintIn(4 /* LogLevel_Error */, "[E]" + fmt, args);
  };
} else if (CSM_LOG_LEVEL == CSM_LOG_LEVEL_WARNING) {
  CubismLogWarning = (fmt, ...args) => {
    CubismLogPrintIn(3 /* LogLevel_Warning */, "[W]" + fmt, args);
  };
  CubismLogError = (fmt, ...args) => {
    CubismLogPrintIn(4 /* LogLevel_Error */, "[E]" + fmt, args);
  };
} else if (CSM_LOG_LEVEL == CSM_LOG_LEVEL_ERROR) {
  CubismLogError = (fmt, ...args) => {
    CubismLogPrintIn(4 /* LogLevel_Error */, "[E]" + fmt, args);
  };
}
var CubismDebug = class {
  /**
   * ログを出力する。第一引数にログレベルを設定する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param format 書式付き文字列
   * @param args 可変長引数
   */
  static print(logLevel, format, args) {
    if (logLevel < CubismFramework.getLoggingLevel()) {
      return;
    }
    const logPrint = CubismFramework.coreLogFunction;
    if (!logPrint) return;
    const buffer2 = format.replace(/\{(\d+)\}/g, (m, k) => {
      return args[k];
    });
    logPrint(buffer2);
  }
  /**
   * データから指定した長さだけダンプ出力する。
   * CubismFramework.initialize()時にオプションで設定されたログ出力レベルを下回る場合はログに出さない。
   *
   * @param logLevel ログレベルの設定
   * @param data ダンプするデータ
   * @param length ダンプする長さ
   */
  static dumpBytes(logLevel, data, length) {
    for (let i = 0; i < length; i++) {
      if (i % 16 == 0 && i > 0) this.print(logLevel, "\n");
      else if (i % 8 == 0 && i > 0) this.print(logLevel, "  ");
      this.print(logLevel, "{0} ", [data[i] & 255]);
    }
    this.print(logLevel, "\n");
  }
  /**
   * private コンストラクタ
   */
  constructor() {
  }
};
var Live2DCubismFramework7;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismDebug = CubismDebug;
})(Live2DCubismFramework7 || (Live2DCubismFramework7 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismrenderer.ts
var CubismRenderer = class {
  /**
   * レンダラのインスタンスを生成して取得する
   *
   * @return レンダラのインスタンス
   */
  static create() {
    return null;
  }
  /**
   * レンダラのインスタンスを解放する
   */
  static delete(renderer) {
    renderer = null;
  }
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   *
   * @param model モデルのインスタンス
   */
  initialize(model) {
    this._model = model;
    if (model.isBlendModeEnabled()) {
      this.useHighPrecisionMask(true);
      CubismLogInfo(
        "This model uses a high-resolution mask because it operates in blend mode."
      );
    }
  }
  /**
   * モデルを描画する
   * @param shaderPath ブレンドモード用シェーダのパス
   */
  drawModel(shaderPath = null) {
    if (this.getModel() == null) return;
    this.doDrawModel(shaderPath);
  }
  /**
   * Model-View-Projection 行列をセットする
   * 配列は複製されるので、元の配列は外で破棄して良い
   *
   * @param matrix44 Model-View-Projection 行列
   */
  setMvpMatrix(matrix44) {
    this._mvpMatrix4x4.setMatrix(matrix44.getArray());
  }
  /**
   * Model-View-Projection 行列を取得する
   *
   * @return Model-View-Projection 行列
   */
  getMvpMatrix() {
    return this._mvpMatrix4x4;
  }
  /**
   * モデルの色をセットする
   * 各色0.0~1.0の間で指定する（1.0が標準の状態）
   *
   * @param red 赤チャンネルの値
   * @param green 緑チャンネルの値
   * @param blue 青チャンネルの値
   * @param alpha αチャンネルの値
   */
  setModelColor(red, green, blue, alpha) {
    this._modelColor.r = CubismMath.clamp(red, 0, 1);
    this._modelColor.g = CubismMath.clamp(green, 0, 1);
    this._modelColor.b = CubismMath.clamp(blue, 0, 1);
    this._modelColor.a = CubismMath.clamp(alpha, 0, 1);
  }
  /**
   * モデルの色を取得する
   * 各色0.0~1.0の間で指定する(1.0が標準の状態)
   *
   * @return RGBAのカラー情報
   */
  getModelColor() {
    return JSON.parse(JSON.stringify(this._modelColor));
  }
  /**
   * 透明度を考慮したモデルの色を計算する。
   *
   * @param opacity 透明度
   *
   * @return RGBAのカラー情報
   */
  getModelColorWithOpacity(opacity2) {
    const modelColorRGBA = this.getModelColor();
    modelColorRGBA.a *= opacity2;
    if (this.isPremultipliedAlpha()) {
      modelColorRGBA.r *= modelColorRGBA.a;
      modelColorRGBA.g *= modelColorRGBA.a;
      modelColorRGBA.b *= modelColorRGBA.a;
    }
    return modelColorRGBA;
  }
  /**
   * 乗算済みαの有効・無効をセットする
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsPremultipliedAlpha(enable) {
    this._isPremultipliedAlpha = enable;
  }
  /**
   * 乗算済みαの有効・無効を取得する
   * @return true 乗算済みのα有効
   *         false 乗算済みのα無効
   */
  isPremultipliedAlpha() {
    return this._isPremultipliedAlpha;
  }
  /**
   * カリング（片面描画）の有効・無効をセットする。
   * 有効にするならtrue、無効にするならfalseをセットする
   */
  setIsCulling(culling) {
    this._isCulling = culling;
  }
  /**
   * カリング（片面描画）の有効・無効を取得する。
   *
   * @return true カリング有効
   *         false カリング無効
   */
  isCulling() {
    return this._isCulling;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   * パラメータ値の影響度はレンダラの実装に依存する
   *
   * @param n パラメータの値
   */
  setAnisotropy(n) {
    this._anisotropy = n;
  }
  /**
   * テクスチャの異方性フィルタリングのパラメータをセットする
   *
   * @return 異方性フィルタリングのパラメータ
   */
  getAnisotropy() {
    return this._anisotropy;
  }
  /**
   * レンダリングするモデルを取得する
   *
   * @return レンダリングするモデル
   */
  getModel() {
    return this._model;
  }
  /**
   * マスク描画の方式を変更する。
   * falseの場合、マスクを1枚のテクスチャに分割してレンダリングする（デフォルト）
   * 高速だが、マスク個数の上限が36に限定され、質も荒くなる
   * trueの場合、パーツ描画の前にその都度必要なマスクを描き直す
   * レンダリング品質は高いが描画処理負荷は増す
   *
   * @param high 高精細マスクに切り替えるか？
   */
  useHighPrecisionMask(high) {
    this._useHighPrecisionMask = high;
  }
  /**
   * マスクの描画方式を取得する
   *
   * @return true 高精細方式
   *         false デフォルト
   */
  isUsingHighPrecisionMask() {
    return this._useHighPrecisionMask;
  }
  /**
   * モデルを描画したバッファのサイズを設定
   *
   * @param[in]   width  -> モデルを描画したバッファの幅
   * @param[in]   height -> モデルを描画したバッファの高さ
   */
  setRenderTargetSize(width, height) {
    this._modelRenderTargetWidth = width;
    this._modelRenderTargetHeight = height;
  }
  /**
   * コンストラクタ
   */
  constructor(width, height) {
    this._modelRenderTargetWidth = width;
    this._modelRenderTargetHeight = height;
    this._isCulling = false;
    this._isPremultipliedAlpha = false;
    this._anisotropy = 0;
    this._model = null;
    this._modelColor = new CubismTextureColor();
    this._useHighPrecisionMask = false;
    this._mvpMatrix4x4 = new CubismMatrix44();
    this._mvpMatrix4x4.loadIdentity();
  }
};
var CubismBlendMode = /* @__PURE__ */ ((CubismBlendMode2) => {
  CubismBlendMode2[CubismBlendMode2["CubismBlendMode_Normal"] = 0] = "CubismBlendMode_Normal";
  CubismBlendMode2[CubismBlendMode2["CubismBlendMode_Additive"] = 1] = "CubismBlendMode_Additive";
  CubismBlendMode2[CubismBlendMode2["CubismBlendMode_Multiplicative"] = 2] = "CubismBlendMode_Multiplicative";
  return CubismBlendMode2;
})(CubismBlendMode || {});
var CubismTextureColor = class {
  /**
   * コンストラクタ
   */
  constructor(r = 1, g = 1, b = 1, a = 1) {
    this.r = r;
    this.g = g;
    this.b = b;
    this.a = a;
  }
  // αチャンネル
};
var CubismClippingContext = class {
  /**
   * 引数付きコンストラクタ
   */
  constructor(clippingDrawableIndices, clipCount) {
    this._clippingIdList = clippingDrawableIndices;
    this._clippingIdCount = clipCount;
    this._allClippedDrawRect = new csmRect();
    this._layoutBounds = new csmRect();
    this._clippedDrawableIndexList = [];
    this._clippedOffscreenIndexList = [];
    this._matrixForMask = new CubismMatrix44();
    this._matrixForDraw = new CubismMatrix44();
    this._bufferIndex = 0;
    this._layoutChannelIndex = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    if (this._layoutBounds != null) {
      this._layoutBounds = null;
    }
    if (this._allClippedDrawRect != null) {
      this._allClippedDrawRect = null;
    }
    if (this._clippedDrawableIndexList != null) {
      this._clippedDrawableIndexList = null;
    }
    if (this._clippedOffscreenIndexList != null) {
      this._clippedOffscreenIndexList = null;
    }
  }
  /**
   * このマスクにクリップされる描画オブジェクトを追加する
   *
   * @param drawableIndex クリッピング対象に追加する描画オブジェクトのインデックス
   */
  addClippedDrawable(drawableIndex) {
    this._clippedDrawableIndexList.push(drawableIndex);
  }
  /**
   * このマスクにクリップされるオフスクリーンオブジェクトを追加する
   *
   * @param offscreenIndex クリッピング対象に追加するオフスクリーンオブジェクトのインデックス
   */
  addClippedOffscreen(offscreenIndex) {
    this._clippedOffscreenIndexList.push(offscreenIndex);
  }
  // このマスクが割り当てられるレンダーテクスチャ（フレームバッファ）やカラーバッファのインデックス
};
var Live2DCubismFramework8;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismBlendMode = CubismBlendMode;
  Live2DCubismFramework36.CubismRenderer = CubismRenderer;
  Live2DCubismFramework36.CubismTextureColor = CubismTextureColor;
})(Live2DCubismFramework8 || (Live2DCubismFramework8 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/utils/cubismjsonextension.ts
var CubismJsonExtension = class _CubismJsonExtension {
  static parseJsonObject(obj, map) {
    Object.keys(obj).forEach((key) => {
      if (typeof obj[key] == "boolean") {
        const convValue = Boolean(obj[key]);
        map.put(key, new JsonBoolean(convValue));
      } else if (typeof obj[key] == "string") {
        const convValue = String(obj[key]);
        map.put(key, new JsonString(convValue));
      } else if (typeof obj[key] == "number") {
        const convValue = Number(obj[key]);
        map.put(key, new JsonFloat(convValue));
      } else if (obj[key] instanceof Array) {
        map.put(
          key,
          _CubismJsonExtension.parseJsonArray(obj[key])
        );
      } else if (obj[key] instanceof Object) {
        map.put(
          key,
          _CubismJsonExtension.parseJsonObject(obj[key], new JsonMap())
        );
      } else if (obj[key] == null) {
        map.put(key, new JsonNullvalue());
      } else {
        map.put(key, obj[key]);
      }
    });
    return map;
  }
  static parseJsonArray(obj) {
    const arr = new JsonArray();
    Object.keys(obj).forEach((key) => {
      const convKey = Number(key);
      if (typeof convKey == "number") {
        if (typeof obj[key] == "boolean") {
          const convValue = Boolean(obj[key]);
          arr.add(new JsonBoolean(convValue));
        } else if (typeof obj[key] == "string") {
          const convValue = String(obj[key]);
          arr.add(new JsonString(convValue));
        } else if (typeof obj[key] == "number") {
          const convValue = Number(obj[key]);
          arr.add(new JsonFloat(convValue));
        } else if (obj[key] instanceof Array) {
          arr.add(this.parseJsonArray(obj[key]));
        } else if (obj[key] instanceof Object) {
          arr.add(this.parseJsonObject(obj[key], new JsonMap()));
        } else if (obj[key] == null) {
          arr.add(new JsonNullvalue());
        } else {
          arr.add(obj[key]);
        }
      } else if (obj[key] instanceof Array) {
        arr.add(this.parseJsonArray(obj[key]));
      } else if (obj[key] instanceof Object) {
        arr.add(this.parseJsonObject(obj[key], new JsonMap()));
      } else if (obj[key] == null) {
        arr.add(new JsonNullvalue());
      } else {
        const convValue = Array(obj[key]);
        for (let i = 0; i < convValue.length; i++) {
          arr.add(convValue[i]);
        }
      }
    });
    return arr;
  }
};

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/utils/cubismjson.ts
var CSM_JSON_ERROR_TYPE_MISMATCH = "Error: type mismatch";
var CSM_JSON_ERROR_INDEX_OF_BOUNDS = "Error: index out of bounds";
var Value2 = class _Value {
  /**
   * コンストラクタ
   */
  constructor() {
  }
  /**
   * 要素を文字列型で返す(string)
   */
  getRawString(defaultValue, indent) {
    return this.getString(defaultValue, indent);
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(defaultValue = 0) {
    return defaultValue;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(defaultValue = 0) {
    return defaultValue;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(defaultValue = false) {
    return defaultValue;
  }
  /**
   * サイズを返す
   */
  getSize() {
    return 0;
  }
  /**
   * 要素を配列で返す(Value[])
   */
  getArray(defaultValue = null) {
    return defaultValue;
  }
  /**
   * 要素をコンテナで返す(array)
   */
  getVector(defaultValue = new Array()) {
    return defaultValue;
  }
  /**
   * 要素をマップで返す(Map<String, Value>)
   */
  getMap(defaultValue) {
    return defaultValue;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(index) {
    return _Value.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }
  /**
   * 添字演算子[string]
   */
  getValueByString(s) {
    return _Value.nullValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }
  /**
   * マップのキー一覧をコンテナで返す
   *
   * @return マップのキーの一覧
   */
  getKeys() {
    return _Value.dummyKeys;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return false;
  }
  /**
   * Valueの種類がnullならtrue
   */
  isNull() {
    return false;
  }
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return false;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return false;
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return false;
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return false;
  }
  /**
   * Valueの種類がマップ型ならtrue
   */
  isMap() {
    return false;
  }
  equals(value) {
    return false;
  }
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return false;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(errorStr) {
    return JsonError.errorValue;
  }
  /**
   * 初期化用メソッド
   */
  static staticInitializeNotForClientCall() {
    JsonBoolean.trueValue = new JsonBoolean(true);
    JsonBoolean.falseValue = new JsonBoolean(false);
    _Value.errorValue = new JsonError("ERROR", true);
    _Value.nullValue = new JsonNullvalue();
    _Value.dummyKeys = new Array();
  }
  /**
   * リリース用メソッド
   */
  static staticReleaseNotForClientCall() {
    JsonBoolean.trueValue = null;
    JsonBoolean.falseValue = null;
    _Value.errorValue = null;
    _Value.nullValue = null;
    _Value.dummyKeys = null;
  }
  // 明示的に連想配列をany型で指定
};
var CubismJson = class _CubismJson {
  /**
   * コンストラクタ
   */
  constructor(buffer2, length) {
    this._parseCallback = CubismJsonExtension.parseJsonObject;
    this._error = null;
    this._lineCount = 0;
    this._root = null;
    if (buffer2 != void 0) {
      this.parseBytes(buffer2, length, this._parseCallback);
    }
  }
  /**
   * バイトデータから直接ロードしてパースする
   *
   * @param buffer バッファ
   * @param size バッファサイズ
   * @return CubismJsonクラスのインスタンス。失敗したらNULL
   */
  static create(buffer2, size) {
    const json = new _CubismJson();
    const succeeded = json.parseBytes(
      buffer2,
      size,
      json._parseCallback
    );
    if (!succeeded) {
      _CubismJson.delete(json);
      return null;
    } else {
      return json;
    }
  }
  /**
   * パースしたJSONオブジェクトの解放処理
   *
   * @param instance CubismJsonクラスのインスタンス
   */
  static delete(instance) {
    instance = null;
  }
  /**
   * パースしたJSONのルート要素を返す
   */
  getRoot() {
    return this._root;
  }
  /**
   *  UnicodeのバイナリをStringに変換
   *
   * @param buffer 変換するバイナリデータ
   * @return 変換後の文字列
   */
  static arrayBufferToString(buffer2) {
    const uint8Array = new Uint8Array(buffer2);
    let str = "";
    for (let i = 0, len = uint8Array.length; i < len; ++i) {
      str += "%" + this.pad(uint8Array[i].toString(16));
    }
    str = decodeURIComponent(str);
    return str;
  }
  /**
   * エンコード、パディング
   */
  static pad(n) {
    return n.length < 2 ? "0" + n : n;
  }
  /**
   * JSONのパースを実行する
   * @param buffer    パース対象のデータバイト
   * @param size      データバイトのサイズ
   * return true : 成功
   * return false: 失敗
   */
  parseBytes(buffer2, size, parseCallback) {
    const endPos = new Array(1);
    const decodeBuffer = _CubismJson.arrayBufferToString(buffer2);
    if (parseCallback == void 0) {
      this._root = this.parseValue(decodeBuffer, size, 0, endPos);
    } else {
      this._root = parseCallback(JSON.parse(decodeBuffer), new JsonMap());
    }
    if (this._error) {
      let strbuf = "\0";
      strbuf = "Json parse error : @line " + (this._lineCount + 1) + "\n";
      this._root = new JsonString(strbuf);
      CubismLogInfo("{0}", this._root.getRawString());
      return false;
    } else if (this._root == null) {
      this._root = new JsonError(this._error, false);
      return false;
    }
    return true;
  }
  /**
   * パース時のエラー値を返す
   */
  getParseError() {
    return this._error;
  }
  /**
   * ルート要素の次の要素がファイルの終端だったらtrueを返す
   */
  checkEndOfFile() {
    return this._root.getArray()[1].equals("EOF");
  }
  /**
   * JSONエレメントからValue(float,String,Value*,Array,null,true,false)をパースする
   * エレメントの書式に応じて内部でParseString(), ParseObject(), ParseArray()を呼ぶ
   *
   * @param   buffer      JSONエレメントのバッファ
   * @param   length      パースする長さ
   * @param   begin       パースを開始する位置
   * @param   outEndPos   パース終了時の位置
   * @return      パースから取得したValueオブジェクト
   */
  parseValue(buffer2, length, begin, outEndPos) {
    if (this._error) return null;
    let o = null;
    let i = begin;
    let f;
    for (; i < length; i++) {
      const c = buffer2[i];
      switch (c) {
        case "-":
        case ".":
        case "0":
        case "1":
        case "2":
        case "3":
        case "4":
        case "5":
        case "6":
        case "7":
        case "8":
        case "9": {
          const afterString = new Array(1);
          f = strtod(buffer2.slice(i), afterString);
          outEndPos[0] = buffer2.indexOf(afterString[0]);
          return new JsonFloat(f);
        }
        case '"':
          return new JsonString(
            this.parseString(buffer2, length, i + 1, outEndPos)
          );
        // \"の次の文字から
        case "[":
          o = this.parseArray(buffer2, length, i + 1, outEndPos);
          return o;
        case "{":
          o = this.parseObject(buffer2, length, i + 1, outEndPos);
          return o;
        case "n":
          if (i + 3 < length) {
            o = new JsonNullvalue();
            outEndPos[0] = i + 4;
          } else {
            this._error = "parse null";
          }
          return o;
        case "t":
          if (i + 3 < length) {
            o = JsonBoolean.trueValue;
            outEndPos[0] = i + 4;
          } else {
            this._error = "parse true";
          }
          return o;
        case "f":
          if (i + 4 < length) {
            o = JsonBoolean.falseValue;
            outEndPos[0] = i + 5;
          } else {
            this._error = "illegal ',' position";
          }
          return o;
        case ",":
          this._error = "illegal ',' position";
          return null;
        case "]":
          outEndPos[0] = i;
          return null;
        case "\n":
          this._lineCount++;
        // falls through
        case " ":
        case "	":
        case "\r":
        default:
          break;
      }
    }
    this._error = "illegal end of value";
    return null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   *
   * @param   string  ->  パース対象の文字列
   * @param   length  ->  パースする長さ
   * @param   begin   ->  パースを開始する位置
   * @param  outEndPos   ->  パース終了時の位置
   * @return      パースした文F字列要素
   */
  parseString(string, length, begin, outEndPos) {
    if (this._error) {
      return null;
    }
    if (!string) {
      this._error = "string is null";
      return null;
    }
    let i = begin;
    let c, c2;
    let ret = "";
    let bufStart = begin;
    for (; i < length; i++) {
      c = string[i];
      switch (c) {
        case '"': {
          outEndPos[0] = i + 1;
          ret += string.substr(bufStart, i - bufStart);
          return ret;
        }
        // falls through
        case "//": {
          i++;
          if (i - 1 > bufStart) {
            ret += string.substr(bufStart, i - bufStart);
          }
          bufStart = i + 1;
          if (i < length) {
            c2 = string[i];
            switch (c2) {
              case "\\":
                ret += "\\";
                break;
              case '"':
                ret += '"';
                break;
              case "/":
                ret += "/";
                break;
              case "b":
                ret += "\b";
                break;
              case "f":
                ret += "\f";
                break;
              case "n":
                ret += "\n";
                break;
              case "r":
                ret += "\r";
                break;
              case "t":
                ret += "	";
                break;
              case "u":
                this._error = "parse string/unicord escape not supported";
                break;
              default:
                break;
            }
          } else {
            this._error = "parse string/escape error";
          }
        }
        // falls through
        default: {
          break;
        }
      }
    }
    this._error = "parse string/illegal end";
    return null;
  }
  /**
   * JSONのオブジェクトエレメントをパースしてValueオブジェクトを返す
   *
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseObject(buffer2, length, begin, outEndPos) {
    if (this._error) {
      return null;
    }
    if (!buffer2) {
      this._error = "buffer is null";
      return null;
    }
    const ret = new JsonMap();
    let key = "";
    let i = begin;
    let c = "";
    const localRetEndPos2 = Array(1);
    let ok = false;
    for (; i < length; i++) {
      FOR_LOOP: for (; i < length; i++) {
        c = buffer2[i];
        switch (c) {
          case '"':
            key = this.parseString(buffer2, length, i + 1, localRetEndPos2);
            if (this._error) {
              return null;
            }
            i = localRetEndPos2[0];
            ok = true;
            break FOR_LOOP;
          //-- loopから出る
          case "}":
            outEndPos[0] = i + 1;
            return ret;
          // 空
          case ":":
            this._error = "illegal ':' position";
            break;
          case "\n":
            this._lineCount++;
          // falls through
          default:
            break;
        }
      }
      if (!ok) {
        this._error = "key not found";
        return null;
      }
      ok = false;
      FOR_LOOP2: for (; i < length; i++) {
        c = buffer2[i];
        switch (c) {
          case ":":
            ok = true;
            i++;
            break FOR_LOOP2;
          case "}":
            this._error = "illegal '}' position";
            break;
          // falls through
          case "\n":
            this._lineCount++;
          // case ' ': case '\t' : case '\r':
          // falls through
          default:
            break;
        }
      }
      if (!ok) {
        this._error = "':' not found";
        return null;
      }
      const value = this.parseValue(buffer2, length, i, localRetEndPos2);
      if (this._error) {
        return null;
      }
      i = localRetEndPos2[0];
      ret.put(key, value);
      FOR_LOOP3: for (; i < length; i++) {
        c = buffer2[i];
        switch (c) {
          case ",":
            break FOR_LOOP3;
          case "}":
            outEndPos[0] = i + 1;
            return ret;
          // 正常終了
          case "\n":
            this._lineCount++;
          // falls through
          default:
            break;
        }
      }
    }
    this._error = "illegal end of perseObject";
    return null;
  }
  /**
   * 次の「"」までの文字列をパースする。
   * @param buffer    JSONエレメントのバッファ
   * @param length    パースする長さ
   * @param begin     パースを開始する位置
   * @param outEndPos パース終了時の位置
   * @return パースから取得したValueオブジェクト
   */
  parseArray(buffer2, length, begin, outEndPos) {
    if (this._error) {
      return null;
    }
    if (!buffer2) {
      this._error = "buffer is null";
      return null;
    }
    let ret = new JsonArray();
    let i = begin;
    let c;
    const localRetEndpos2 = new Array(1);
    for (; i < length; i++) {
      const value = this.parseValue(buffer2, length, i, localRetEndpos2);
      if (this._error) {
        return null;
      }
      i = localRetEndpos2[0];
      if (value) {
        ret.add(value);
      }
      FOR_LOOP: for (; i < length; i++) {
        c = buffer2[i];
        switch (c) {
          case ",":
            break FOR_LOOP;
          case "]":
            outEndPos[0] = i + 1;
            return ret;
          // 終了
          case "\n":
            ++this._lineCount;
          //case ' ': case '\t': case '\r':
          // falls through
          default:
            break;
        }
      }
    }
    ret = void 0;
    this._error = "illegal end of parseObject";
    return null;
  }
  // パースされたルート要素
};
var JsonFloat = class extends Value2 {
  /**
   * コンストラクタ
   */
  constructor(v) {
    super();
    this._value = v;
  }
  /**
   * Valueの種類が数値型ならtrue
   */
  isFloat() {
    return true;
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    const strbuf = "\0";
    this._value = parseFloat(strbuf);
    this._stringBuffer = strbuf;
    return this._stringBuffer;
  }
  /**
   * 要素を数値型で返す(number)
   */
  toInt(defaultValue = 0) {
    return parseInt(this._value.toString());
  }
  /**
   * 要素を数値型で返す(number)
   */
  toFloat(defaultValue = 0) {
    return this._value;
  }
  equals(value) {
    if ("number" === typeof value) {
      if (Math.round(value)) {
        return false;
      } else {
        return value == this._value;
      }
    }
    return false;
  }
  // JSON要素の値
};
var JsonBoolean = class extends Value2 {
  /**
   * Valueの種類が真偽値ならtrue
   */
  isBool() {
    return true;
  }
  /**
   * 要素を真偽値で返す(boolean)
   */
  toBoolean(defaultValue = false) {
    return this._boolValue;
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    this._stringBuffer = this._boolValue ? "true" : "false";
    return this._stringBuffer;
  }
  equals(value) {
    if ("boolean" === typeof value) {
      return value == this._boolValue;
    }
    return false;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return true;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(v) {
    super();
    this._boolValue = v;
  }
  // JSON要素の値
};
var JsonString = class extends Value2 {
  /**
   * 引数付きコンストラクタ
   */
  constructor(s) {
    super();
    this._stringBuffer = s;
  }
  /**
   * Valueの種類が文字列ならtrue
   */
  isString() {
    return true;
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    return this._stringBuffer;
  }
  equals(value) {
    if ("string" === typeof value) {
      return this._stringBuffer == value;
    }
    return false;
  }
};
var JsonError = class extends JsonString {
  /**
   * Valueの値が静的ならtrue、静的なら解放しない
   */
  isStatic() {
    return this._isStatic;
  }
  /**
   * エラー情報をセットする
   */
  setErrorNotForClientCall(s) {
    this._stringBuffer = s;
    return this;
  }
  /**
   * 引数付きコンストラクタ
   */
  constructor(s, isStatic) {
    if ("string" === typeof s) {
      super(s);
    } else {
      super(s);
    }
    this._isStatic = isStatic;
  }
  /**
   * Valueの種類がエラー値ならtrue
   */
  isError() {
    return true;
  }
  // 静的なValueかどうか
};
var JsonNullvalue = class extends Value2 {
  /**
   * Valueの種類がNULL値ならtrue
   */
  isNull() {
    return true;
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    return this._stringBuffer;
  }
  /**
   * Valueの値が静的ならtrue, 静的なら解放しない
   */
  isStatic() {
    return true;
  }
  /**
   * Valueにエラー値をセットする
   */
  setErrorNotForClientCall(s) {
    this._stringBuffer = s;
    return JsonError.nullValue;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._stringBuffer = "NullValue";
  }
};
var JsonArray = class extends Value2 {
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._array = new Array();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let i = 0; i < this._array.length; i++) {
      let v = this._array[i];
      if (v && !v.isStatic()) {
        v = void 0;
        v = null;
      }
    }
  }
  /**
   * Valueの種類が配列ならtrue
   */
  isArray() {
    return true;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(index) {
    if (index < 0 || this._array.length <= index) {
      return Value2.errorValue.setErrorNotForClientCall(
        CSM_JSON_ERROR_INDEX_OF_BOUNDS
      );
    }
    const v = this._array[index];
    if (v == null) {
      return Value2.nullValue;
    }
    return v;
  }
  /**
   * 添字演算子[string]
   */
  getValueByString(s) {
    return Value2.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    const stringBuffer = indent + "[\n";
    for (let i = 0; i < this._array.length; i++) {
      const v = this._array[i];
      this._stringBuffer += indent + "" + v.getString(indent + " ") + "\n";
    }
    this._stringBuffer = stringBuffer + indent + "]\n";
    return this._stringBuffer;
  }
  /**
   * 配列要素を追加する
   * @param v 追加する要素
   */
  add(v) {
    this._array.push(v);
  }
  /**
   * 要素をコンテナで返す(Array<Value>)
   */
  getVector(defaultValue = null) {
    return this._array;
  }
  /**
   * 要素の数を返す
   */
  getSize() {
    return this._array.length;
  }
  // JSON要素の値
};
var JsonMap = class extends Value2 {
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._map = /* @__PURE__ */ new Map();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._map.clear();
  }
  /**
   * Valueの値がMap型ならtrue
   */
  isMap() {
    return true;
  }
  /**
   * 添字演算子[string]
   */
  getValueByString(s) {
    const ret = this._map.get(s);
    if (ret != void 0) {
      return ret;
    }
    return Value2.nullValue;
  }
  /**
   * 添字演算子[index]
   */
  getValueByIndex(index) {
    return Value2.errorValue.setErrorNotForClientCall(
      CSM_JSON_ERROR_TYPE_MISMATCH
    );
  }
  /**
   * 要素を文字列で返す(string型)
   */
  getString(defaultValue, indent) {
    this._stringBuffer = indent + "{\n";
    for (const element of this._map) {
      const key = element[0];
      const v = element[1];
      this._stringBuffer += indent + " " + key + " : " + v.getString(indent + "   ") + " \n";
    }
    this._stringBuffer += indent + "}\n";
    return this._stringBuffer;
  }
  /**
   * 要素をMap型で返す
   */
  getMap(defaultValue) {
    return this._map;
  }
  /**
   * Mapに要素を追加する
   */
  put(key, v) {
    this._map.set(key, v);
  }
  /**
   * Mapからキーのリストを取得する
   */
  getKeys() {
    if (!this._keys) {
      this._keys = [...this._map.keys()];
    }
    return this._keys;
  }
  /**
   * Mapの要素数を取得する
   */
  getSize() {
    return this._keys.length;
  }
  // JSON要素の値
};
var Live2DCubismFramework9;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismJson = CubismJson;
  Live2DCubismFramework36.JsonArray = JsonArray;
  Live2DCubismFramework36.JsonBoolean = JsonBoolean;
  Live2DCubismFramework36.JsonError = JsonError;
  Live2DCubismFramework36.JsonFloat = JsonFloat;
  Live2DCubismFramework36.JsonMap = JsonMap;
  Live2DCubismFramework36.JsonNullvalue = JsonNullvalue;
  Live2DCubismFramework36.JsonString = JsonString;
  Live2DCubismFramework36.Value = Value2;
})(Live2DCubismFramework9 || (Live2DCubismFramework9 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/live2dcubismframework.ts
function strtod(s, endPtr) {
  let index = 0;
  for (let i = 1; ; i++) {
    const testC = s.slice(i - 1, i);
    if (testC == "e" || testC == "-" || testC == "E") {
      continue;
    }
    const test = s.substring(0, i);
    const number = Number(test);
    if (isNaN(number)) {
      break;
    }
    index = i;
  }
  let d = parseFloat(s);
  if (isNaN(d)) {
    d = NaN;
  }
  endPtr[0] = s.slice(index);
  return d;
}
var s_isStarted = false;
var s_isInitialized = false;
var s_option = null;
var s_cubismIdManager = null;
var Constant = Object.freeze({
  vertexOffset: 0,
  // メッシュ頂点のオフセット値
  vertexStep: 2
  // メッシュ頂点のステップ値
});
function csmDelete(address) {
  if (!address) {
    return;
  }
  address = void 0;
}
var CubismFramework = class {
  /**
   * Cubism FrameworkのAPIを使用可能にする。
   *  APIを実行する前に必ずこの関数を実行すること。
   *  一度準備が完了して以降は、再び実行しても内部処理がスキップされます。
   *
   * @param    option      Optionクラスのインスタンス
   *
   * @return   準備処理が完了したらtrueが返ります。
   */
  static startUp(option = null) {
    if (s_isStarted) {
      CubismLogInfo("CubismFramework.startUp() is already done.");
      return s_isStarted;
    }
    s_option = option;
    if (s_option != null) {
      Live2DCubismCore.Logging.csmSetLogFunction(s_option.logFunction);
    }
    s_isStarted = true;
    if (s_isStarted) {
      const version = Live2DCubismCore.Version.csmGetVersion();
      const major = (version & 4278190080) >> 24;
      const minor = (version & 16711680) >> 16;
      const patch = version & 65535;
      const versionNumber = version;
      CubismLogInfo(
        `Live2D Cubism Core version: {0}.{1}.{2} ({3})`,
        ("00" + major).slice(-2),
        ("00" + minor).slice(-2),
        ("0000" + patch).slice(-4),
        versionNumber
      );
    }
    CubismLogInfo("CubismFramework.startUp() is complete.");
    return s_isStarted;
  }
  /**
   * StartUp()で初期化したCubismFrameworkの各パラメータをクリアします。
   * Dispose()したCubismFrameworkを再利用する際に利用してください。
   */
  static cleanUp() {
    s_isStarted = false;
    s_isInitialized = false;
    s_option = null;
    s_cubismIdManager = null;
  }
  /**
   * Cubism Framework内のリソースを初期化してモデルを表示可能な状態にします。<br>
   *     再度Initialize()するには先にDispose()を実行する必要があります。
   *
   * @param memorySize 初期化時メモリ量 [byte(s)]
   *    複数モデル表示時などにモデルが更新されない際に使用してください。
   *    指定する際は必ず1024*1024*16 byte(16MB)以上の値を指定してください。
   *    それ以外はすべて1024*1024*16 byteに丸めます。
   */
  static initialize(memorySize = 0) {
    CSM_ASSERT(s_isStarted);
    if (!s_isStarted) {
      CubismLogWarning("CubismFramework is not started.");
      return;
    }
    if (s_isInitialized) {
      CubismLogWarning(
        "CubismFramework.initialize() skipped, already initialized."
      );
      return;
    }
    Value2.staticInitializeNotForClientCall();
    s_cubismIdManager = new CubismIdManager();
    Live2DCubismCore.Memory.initializeAmountOfMemory(memorySize);
    s_isInitialized = true;
    CubismLogInfo("CubismFramework.initialize() is complete.");
  }
  /**
   * Cubism Framework内の全てのリソースを解放します。
   *      ただし、外部で確保されたリソースについては解放しません。
   *      外部で適切に破棄する必要があります。
   */
  static dispose() {
    CSM_ASSERT(s_isStarted);
    if (!s_isStarted) {
      CubismLogWarning("CubismFramework is not started.");
      return;
    }
    if (!s_isInitialized) {
      CubismLogWarning("CubismFramework.dispose() skipped, not initialized.");
      return;
    }
    Value2.staticReleaseNotForClientCall();
    s_cubismIdManager.release();
    s_cubismIdManager = null;
    CubismRenderer.staticRelease();
    s_isInitialized = false;
    CubismLogInfo("CubismFramework.dispose() is complete.");
  }
  /**
   * Cubism FrameworkのAPIを使用する準備が完了したかどうか
   * @return APIを使用する準備が完了していればtrueが返ります。
   */
  static isStarted() {
    return s_isStarted;
  }
  /**
   * Cubism Frameworkのリソース初期化がすでに行われているかどうか
   * @return リソース確保が完了していればtrueが返ります
   */
  static isInitialized() {
    return s_isInitialized;
  }
  /**
   * Core APIにバインドしたログ関数を実行する
   *
   * @praram message ログメッセージ
   */
  static coreLogFunction(message) {
    if (!Live2DCubismCore.Logging.csmGetLogFunction()) {
      return;
    }
    Live2DCubismCore.Logging.csmGetLogFunction()(message);
  }
  /**
   * 現在のログ出力レベル設定の値を返す。
   *
   * @return  現在のログ出力レベル設定の値
   */
  static getLoggingLevel() {
    if (s_option != null) {
      return s_option.loggingLevel;
    }
    return 5 /* LogLevel_Off */;
  }
  /**
   * IDマネージャのインスタンスを取得する
   * @return CubismManagerクラスのインスタンス
   */
  static getIdManager() {
    return s_cubismIdManager;
  }
  /**
   * 静的クラスとして使用する
   * インスタンス化させない
   */
  constructor() {
  }
};
var Live2DCubismFramework10;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.Constant = Constant;
  Live2DCubismFramework36.csmDelete = csmDelete;
  Live2DCubismFramework36.CubismFramework = CubismFramework;
})(Live2DCubismFramework10 || (Live2DCubismFramework10 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/effect/cubismbreath.ts
var CubismBreath = class _CubismBreath {
  /**
   * インスタンスの作成
   */
  static create() {
    return new _CubismBreath();
  }
  /**
   * インスタンスの破棄
   * @param instance 対象のCubismBreath
   */
  static delete(instance) {
    if (instance != null) {
      instance = null;
    }
  }
  /**
   * 呼吸のパラメータの紐づけ
   * @param breathParameters 呼吸を紐づけたいパラメータのリスト
   */
  setParameters(breathParameters) {
    this._breathParameters = breathParameters;
  }
  /**
   * 呼吸に紐づいているパラメータの取得
   * @return 呼吸に紐づいているパラメータのリスト
   */
  getParameters() {
    return this._breathParameters;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(model, deltaTimeSeconds) {
    this._currentTime += deltaTimeSeconds;
    const t = this._currentTime * 2 * Math.PI;
    for (let i = 0; i < this._breathParameters.length; ++i) {
      const data = this._breathParameters[i];
      model.addParameterValueById(
        data.parameterId,
        data.offset + data.peak * Math.sin(t / data.cycle),
        data.weight
      );
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._currentTime = 0;
  }
  // 積算時間[秒]
};
var BreathParameterData = class {
  /**
   * コンストラクタ
   * @param parameterId   呼吸をひもづけるパラメータID
   * @param offset        呼吸を正弦波としたときの、波のオフセット
   * @param peak          呼吸を正弦波としたときの、波の高さ
   * @param cycle         呼吸を正弦波としたときの、波の周期
   * @param weight        パラメータへの重み
   */
  constructor(parameterId, offset, peak, cycle, weight) {
    this.parameterId = parameterId == void 0 ? null : parameterId;
    this.offset = offset == void 0 ? 0 : offset;
    this.peak = peak == void 0 ? 0 : peak;
    this.cycle = cycle == void 0 ? 0 : cycle;
    this.weight = weight == void 0 ? 0 : weight;
  }
  // パラメータへの重み
};
var Live2DCubismFramework11;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.BreathParameterData = BreathParameterData;
  Live2DCubismFramework36.CubismBreath = CubismBreath;
})(Live2DCubismFramework11 || (Live2DCubismFramework11 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/effect/cubismeyeblink.ts
var CubismEyeBlink = class _CubismEyeBlink {
  /**
   * インスタンスを作成する
   * @param modelSetting モデルの設定情報
   * @return 作成されたインスタンス
   * @note 引数がNULLの場合、パラメータIDが設定されていない空のインスタンスを作成する。
   */
  static create(modelSetting = null) {
    return new _CubismEyeBlink(modelSetting);
  }
  /**
   * インスタンスの破棄
   * @param eyeBlink 対象のCubismEyeBlink
   */
  static delete(eyeBlink) {
    if (eyeBlink != null) {
      eyeBlink = null;
    }
  }
  /**
   * まばたきの間隔の設定
   * @param blinkingInterval まばたきの間隔の時間[秒]
   */
  setBlinkingInterval(blinkingInterval) {
    this._blinkingIntervalSeconds = blinkingInterval;
  }
  /**
   * まばたきのモーションの詳細設定
   * @param closing   まぶたを閉じる動作の所要時間[秒]
   * @param closed    まぶたを閉じている動作の所要時間[秒]
   * @param opening   まぶたを開く動作の所要時間[秒]
   */
  setBlinkingSetting(closing, closed, opening) {
    this._closingSeconds = closing;
    this._closedSeconds = closed;
    this._openingSeconds = opening;
  }
  /**
   * まばたきさせるパラメータIDのリストの設定
   * @param parameterIds パラメータのIDのリスト
   */
  setParameterIds(parameterIds) {
    this._parameterIds = parameterIds;
  }
  /**
   * まばたきさせるパラメータIDのリストの取得
   * @return パラメータIDのリスト
   */
  getParameterIds() {
    return this._parameterIds;
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(model, deltaTimeSeconds) {
    this._userTimeSeconds += deltaTimeSeconds;
    let parameterValue;
    let t = 0;
    const blinkingState = this._blinkingState;
    switch (blinkingState) {
      case 2 /* EyeState_Closing */:
        t = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closingSeconds;
        if (t >= 1) {
          t = 1;
          this._blinkingState = 3 /* EyeState_Closed */;
          this._stateStartTimeSeconds = this._userTimeSeconds;
        }
        parameterValue = 1 - t;
        break;
      case 3 /* EyeState_Closed */:
        t = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._closedSeconds;
        if (t >= 1) {
          this._blinkingState = 4 /* EyeState_Opening */;
          this._stateStartTimeSeconds = this._userTimeSeconds;
        }
        parameterValue = 0;
        break;
      case 4 /* EyeState_Opening */:
        t = (this._userTimeSeconds - this._stateStartTimeSeconds) / this._openingSeconds;
        if (t >= 1) {
          t = 1;
          this._blinkingState = 1 /* EyeState_Interval */;
          this._nextBlinkingTime = this.determinNextBlinkingTiming();
        }
        parameterValue = t;
        break;
      case 1 /* EyeState_Interval */:
        if (this._nextBlinkingTime < this._userTimeSeconds) {
          this._blinkingState = 2 /* EyeState_Closing */;
          this._stateStartTimeSeconds = this._userTimeSeconds;
        }
        parameterValue = 1;
        break;
      case 0 /* EyeState_First */:
      default:
        this._blinkingState = 1 /* EyeState_Interval */;
        this._nextBlinkingTime = this.determinNextBlinkingTiming();
        parameterValue = 1;
        break;
    }
    if (!_CubismEyeBlink.CloseIfZero) {
      parameterValue = -parameterValue;
    }
    for (let i = 0; i < this._parameterIds.length; ++i) {
      model.setParameterValueById(this._parameterIds[i], parameterValue);
    }
  }
  /**
   * コンストラクタ
   * @param modelSetting モデルの設定情報
   */
  constructor(modelSetting) {
    this._blinkingState = 0 /* EyeState_First */;
    this._nextBlinkingTime = 0;
    this._stateStartTimeSeconds = 0;
    this._blinkingIntervalSeconds = 4;
    this._closingSeconds = 0.1;
    this._closedSeconds = 0.05;
    this._openingSeconds = 0.15;
    this._userTimeSeconds = 0;
    this._parameterIds = new Array();
    if (modelSetting == null) {
      return;
    }
    this._parameterIds.length = modelSetting.getEyeBlinkParameterCount();
    for (let i = 0; i < modelSetting.getEyeBlinkParameterCount(); ++i) {
      this._parameterIds[i] = modelSetting.getEyeBlinkParameterId(i);
    }
  }
  /**
   * 次の瞬きのタイミングの決定
   *
   * @return 次のまばたきを行う時刻[秒]
   */
  determinNextBlinkingTiming() {
    const r = Math.random();
    return this._userTimeSeconds + r * (2 * this._blinkingIntervalSeconds - 1);
  }
  static {
    // デルタ時間の積算値[秒]
    /**
     * IDで指定された目のパラメータが、0のときに閉じるなら true 、1の時に閉じるなら false 。
     */
    this.CloseIfZero = true;
  }
};
var EyeState = /* @__PURE__ */ ((EyeState2) => {
  EyeState2[EyeState2["EyeState_First"] = 0] = "EyeState_First";
  EyeState2[EyeState2["EyeState_Interval"] = 1] = "EyeState_Interval";
  EyeState2[EyeState2["EyeState_Closing"] = 2] = "EyeState_Closing";
  EyeState2[EyeState2["EyeState_Closed"] = 3] = "EyeState_Closed";
  EyeState2[EyeState2["EyeState_Opening"] = 4] = "EyeState_Opening";
  return EyeState2;
})(EyeState || {});
var Live2DCubismFramework12;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismEyeBlink = CubismEyeBlink;
  Live2DCubismFramework36.EyeState = EyeState;
})(Live2DCubismFramework12 || (Live2DCubismFramework12 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/effect/cubismpose.ts
var Epsilon = 1e-3;
var DefaultFadeInSeconds = 0.5;
var FadeIn = "FadeInTime";
var Link = "Link";
var Groups = "Groups";
var Id = "Id";
var CubismPose = class _CubismPose {
  /**
   * インスタンスの作成
   * @param pose3json pose3.jsonのデータ
   * @param size pose3.jsonのデータのサイズ[byte]
   * @return 作成されたインスタンス
   */
  static create(pose3json, size) {
    const json = CubismJson.create(pose3json, size);
    if (!json) {
      return null;
    }
    const ret = new _CubismPose();
    const root = json.getRoot();
    if (!root.getValueByString(FadeIn).isNull()) {
      ret._fadeTimeSeconds = root.getValueByString(FadeIn).toFloat(DefaultFadeInSeconds);
      if (ret._fadeTimeSeconds < 0) {
        ret._fadeTimeSeconds = DefaultFadeInSeconds;
      }
    }
    const poseListInfo = root.getValueByString(Groups);
    const poseCount = poseListInfo.getSize();
    ret._partGroupCounts.length = poseCount;
    for (let poseIndex = 0; poseIndex < poseCount; ++poseIndex) {
      const idListInfo = poseListInfo.getValueByIndex(poseIndex);
      const idCount = idListInfo.getSize();
      let groupCount = 0;
      for (let groupIndex = 0; groupIndex < idCount; ++groupIndex) {
        const partInfo = idListInfo.getValueByIndex(groupIndex);
        const partData = new PartData();
        const parameterId = CubismFramework.getIdManager().getId(
          partInfo.getValueByString(Id).getRawString()
        );
        partData.partId = parameterId;
        if (!partInfo.getValueByString(Link).isNull()) {
          const linkListInfo = partInfo.getValueByString(Link);
          const linkCount = linkListInfo.getSize();
          for (let linkIndex = 0; linkIndex < linkCount; ++linkIndex) {
            const linkPart = new PartData();
            const linkId = CubismFramework.getIdManager().getId(
              linkListInfo.getValueByIndex(linkIndex).getString()
            );
            linkPart.partId = linkId;
            partData.link.push(linkPart);
          }
        }
        ret._partGroups.push(partData.clone());
        ++groupCount;
      }
      ret._partGroupCounts[poseIndex] = groupCount;
    }
    CubismJson.delete(json);
    return ret;
  }
  /**
   * インスタンスを破棄する
   * @param pose 対象のCubismPose
   */
  static delete(pose) {
    if (pose != null) {
      pose = null;
    }
  }
  /**
   * モデルのパラメータの更新
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  updateParameters(model, deltaTimeSeconds) {
    if (model != this._lastModel) {
      this.reset(model);
    }
    this._lastModel = model;
    if (deltaTimeSeconds < 0) {
      deltaTimeSeconds = 0;
    }
    let beginIndex = 0;
    for (let i = 0; i < this._partGroupCounts.length; i++) {
      const partGroupCount = this._partGroupCounts[i];
      this.doFade(model, deltaTimeSeconds, beginIndex, partGroupCount);
      beginIndex += partGroupCount;
    }
    this.copyPartOpacities(model);
  }
  /**
   * 表示を初期化
   * @param model 対象のモデル
   * @note 不透明度の初期値が0でないパラメータは、不透明度を１に設定する
   */
  reset(model) {
    let beginIndex = 0;
    for (let i = 0; i < this._partGroupCounts.length; ++i) {
      const groupCount = this._partGroupCounts[i];
      for (let j = beginIndex; j < beginIndex + groupCount; ++j) {
        this._partGroups[j].initialize(model);
        const partsIndex = this._partGroups[j].partIndex;
        const paramIndex = this._partGroups[j].parameterIndex;
        if (partsIndex < 0) {
          continue;
        }
        model.setPartOpacityByIndex(partsIndex, j == beginIndex ? 1 : 0);
        model.setParameterValueByIndex(paramIndex, j == beginIndex ? 1 : 0);
        for (let k = 0; k < this._partGroups[j].link.length; ++k) {
          this._partGroups[j].link[k].initialize(model);
        }
      }
      beginIndex += groupCount;
    }
  }
  /**
   * パーツの不透明度をコピー
   *
   * @param model 対象のモデル
   */
  copyPartOpacities(model) {
    for (let groupIndex = 0; groupIndex < this._partGroups.length; ++groupIndex) {
      const partData = this._partGroups[groupIndex];
      if (partData.link.length == 0) {
        continue;
      }
      const partIndex = this._partGroups[groupIndex].partIndex;
      const opacity2 = model.getPartOpacityByIndex(partIndex);
      for (let linkIndex = 0; linkIndex < partData.link.length; ++linkIndex) {
        const linkPart = partData.link[linkIndex];
        const linkPartIndex = linkPart.partIndex;
        if (linkPartIndex < 0) {
          continue;
        }
        model.setPartOpacityByIndex(linkPartIndex, opacity2);
      }
    }
  }
  /**
   * パーツのフェード操作を行う。
   * @param model 対象のモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   * @param beginIndex フェード操作を行うパーツグループの先頭インデックス
   * @param partGroupCount フェード操作を行うパーツグループの個数
   */
  doFade(model, deltaTimeSeconds, beginIndex, partGroupCount) {
    let visiblePartIndex = -1;
    let newOpacity = 1;
    const phi = 0.5;
    const backOpacityThreshold = 0.15;
    for (let i = beginIndex; i < beginIndex + partGroupCount; ++i) {
      const partIndex = this._partGroups[i].partIndex;
      const paramIndex = this._partGroups[i].parameterIndex;
      if (model.getParameterValueByIndex(paramIndex) > Epsilon) {
        if (visiblePartIndex >= 0) {
          break;
        }
        visiblePartIndex = i;
        if (this._fadeTimeSeconds == 0) {
          newOpacity = 1;
          continue;
        }
        newOpacity = model.getPartOpacityByIndex(partIndex);
        newOpacity += deltaTimeSeconds / this._fadeTimeSeconds;
        if (newOpacity > 1) {
          newOpacity = 1;
        }
      }
    }
    if (visiblePartIndex < 0) {
      visiblePartIndex = 0;
      newOpacity = 1;
    }
    for (let i = beginIndex; i < beginIndex + partGroupCount; ++i) {
      const partsIndex = this._partGroups[i].partIndex;
      if (visiblePartIndex == i) {
        model.setPartOpacityByIndex(partsIndex, newOpacity);
      } else {
        let opacity2 = model.getPartOpacityByIndex(partsIndex);
        let a1;
        if (newOpacity < phi) {
          a1 = newOpacity * (phi - 1) / phi + 1;
        } else {
          a1 = (1 - newOpacity) * phi / (1 - phi);
        }
        const backOpacity = (1 - a1) * (1 - newOpacity);
        if (backOpacity > backOpacityThreshold) {
          a1 = 1 - backOpacityThreshold / (1 - newOpacity);
        }
        if (opacity2 > a1) {
          opacity2 = a1;
        }
        model.setPartOpacityByIndex(partsIndex, opacity2);
      }
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._fadeTimeSeconds = DefaultFadeInSeconds;
    this._lastModel = null;
    this._partGroups = new Array();
    this._partGroupCounts = new Array();
  }
  // 前回操作したモデル
};
var PartData = class _PartData {
  /**
   * コンストラクタ
   */
  constructor(v) {
    this.parameterIndex = 0;
    this.partIndex = 0;
    this.link = new Array();
    if (v != void 0) {
      this.partId = v.partId;
      this.link.length = v.link.length;
      for (let i = 0; i < v.link.length; i++) {
        this.link[i] = v.link[i].clone();
      }
    }
  }
  /**
   * =演算子のオーバーロード
   */
  assignment(v) {
    this.partId = v.partId;
    let dstIndex = this.link.length;
    this.link.length += v.link.length;
    for (const partData of v.link) {
      this.link[dstIndex++] = partData.clone();
    }
    return this;
  }
  /**
   * 初期化
   * @param model 初期化に使用するモデル
   */
  initialize(model) {
    this.parameterIndex = model.getParameterIndex(this.partId);
    this.partIndex = model.getPartIndex(this.partId);
    model.setParameterValueByIndex(this.parameterIndex, 1);
  }
  /**
   * オブジェクトのコピーを生成する
   */
  clone() {
    const clonePartData = new _PartData();
    clonePartData.partId = this.partId;
    clonePartData.parameterIndex = this.parameterIndex;
    clonePartData.partIndex = this.partIndex;
    clonePartData.link = new Array();
    clonePartData.link.length = this.link.length;
    for (let i = 0; i < this.link.length; i++) {
      clonePartData.link[i] = this.link[i].clone();
    }
    return clonePartData;
  }
  // 連動するパラメータ
};
var Live2DCubismFramework13;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismPose = CubismPose;
  Live2DCubismFramework36.PartData = PartData;
})(Live2DCubismFramework13 || (Live2DCubismFramework13 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/math/cubismmodelmatrix.ts
var CubismModelMatrix = class extends CubismMatrix44 {
  /**
   * コンストラクタ
   *
   * @param w 横幅
   * @param h 縦幅
   */
  constructor(w2, h) {
    super();
    this._width = w2 !== void 0 ? w2 : 0;
    this._height = h !== void 0 ? h : 0;
    this.setHeight(2);
  }
  /**
   * 横幅を設定
   *
   * @param w 横幅
   */
  setWidth(w2) {
    const scaleX = w2 / this._width;
    const scaleY = scaleX;
    this.scale(scaleX, scaleY);
  }
  /**
   * 縦幅を設定
   * @param h 縦幅
   */
  setHeight(h) {
    const scaleX = h / this._height;
    const scaleY = scaleX;
    this.scale(scaleX, scaleY);
  }
  /**
   * 位置を設定
   *
   * @param x X軸の位置
   * @param y Y軸の位置
   */
  setPosition(x, y) {
    this.translate(x, y);
  }
  /**
   * 中心位置を設定
   *
   * @param x X軸の中心位置
   * @param y Y軸の中心位置
   *
   * @note widthかheightを設定したあとでないと、拡大率が正しく取得できないためずれる。
   */
  setCenterPosition(x, y) {
    this.centerX(x);
    this.centerY(y);
  }
  /**
   * 上辺の位置を設定する
   *
   * @param y 上辺のY軸位置
   */
  top(y) {
    this.setY(y);
  }
  /**
   * 下辺の位置を設定する
   *
   * @param y 下辺のY軸位置
   */
  bottom(y) {
    const h = this._height * this.getScaleY();
    this.translateY(y - h);
  }
  /**
   * 左辺の位置を設定
   *
   * @param x 左辺のX軸位置
   */
  left(x) {
    this.setX(x);
  }
  /**
   * 右辺の位置を設定
   *
   * @param x 右辺のX軸位置
   */
  right(x) {
    const w2 = this._width * this.getScaleX();
    this.translateX(x - w2);
  }
  /**
   * X軸の中心位置を設定
   *
   * @param x X軸の中心位置
   */
  centerX(x) {
    const w2 = this._width * this.getScaleX();
    this.translateX(x - w2 / 2);
  }
  /**
   * X軸の位置を設定
   *
   * @param x X軸の位置
   */
  setX(x) {
    this.translateX(x);
  }
  /**
   * Y軸の中心位置を設定
   *
   * @param y Y軸の中心位置
   */
  centerY(y) {
    const h = this._height * this.getScaleY();
    this.translateY(y - h / 2);
  }
  /**
   * Y軸の位置を設定する
   *
   * @param y Y軸の位置
   */
  setY(y) {
    this.translateY(y);
  }
  /**
   * レイアウト情報から位置を設定
   *
   * @param layout レイアウト情報
   */
  setupFromLayout(layout) {
    const keyWidth = "width";
    const keyHeight = "height";
    const keyX = "x";
    const keyY = "y";
    const keyCenterX = "center_x";
    const keyCenterY = "center_y";
    const keyTop = "top";
    const keyBottom = "bottom";
    const keyLeft = "left";
    const keyRight = "right";
    for (const item of layout) {
      const key = item[0];
      const value = item[1];
      if (key == keyWidth) {
        this.setWidth(value);
      } else if (key == keyHeight) {
        this.setHeight(value);
      }
    }
    for (const item of layout) {
      const key = item[0];
      const value = item[1];
      if (key == keyX) {
        this.setX(value);
      } else if (key == keyY) {
        this.setY(value);
      } else if (key == keyCenterX) {
        this.centerX(value);
      } else if (key == keyCenterY) {
        this.centerY(value);
      } else if (key == keyTop) {
        this.top(value);
      } else if (key == keyBottom) {
        this.bottom(value);
      } else if (key == keyLeft) {
        this.left(value);
      } else if (key == keyRight) {
        this.right(value);
      }
    }
  }
  // 縦幅
};
var Live2DCubismFramework14;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismModelMatrix = CubismModelMatrix;
})(Live2DCubismFramework14 || (Live2DCubismFramework14 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/math/cubismtargetpoint.ts
var FrameRate = 30;
var Epsilon2 = 0.01;
var CubismTargetPoint = class {
  /**
   * コンストラクタ
   */
  constructor() {
    this._faceTargetX = 0;
    this._faceTargetY = 0;
    this._faceX = 0;
    this._faceY = 0;
    this._faceVX = 0;
    this._faceVY = 0;
    this._lastTimeSeconds = 0;
    this._userTimeSeconds = 0;
  }
  /**
   * 更新処理
   */
  update(deltaTimeSeconds) {
    this._userTimeSeconds += deltaTimeSeconds;
    const faceParamMaxV = 40 / 10;
    const maxV = faceParamMaxV * 1 / FrameRate;
    if (this._lastTimeSeconds == 0) {
      this._lastTimeSeconds = this._userTimeSeconds;
      return;
    }
    const deltaTimeWeight = (this._userTimeSeconds - this._lastTimeSeconds) * FrameRate;
    this._lastTimeSeconds = this._userTimeSeconds;
    const timeToMaxSpeed = 0.15;
    const frameToMaxSpeed = timeToMaxSpeed * FrameRate;
    const maxA = deltaTimeWeight * maxV / frameToMaxSpeed;
    const dx = this._faceTargetX - this._faceX;
    const dy = this._faceTargetY - this._faceY;
    if (CubismMath.abs(dx) <= Epsilon2 && CubismMath.abs(dy) <= Epsilon2) {
      return;
    }
    const d = CubismMath.sqrt(dx * dx + dy * dy);
    const vx = maxV * dx / d;
    const vy = maxV * dy / d;
    let ax = vx - this._faceVX;
    let ay = vy - this._faceVY;
    const a = CubismMath.sqrt(ax * ax + ay * ay);
    if (a < -maxA || a > maxA) {
      ax *= maxA / a;
      ay *= maxA / a;
    }
    this._faceVX += ax;
    this._faceVY += ay;
    {
      const maxV2 = 0.5 * (CubismMath.sqrt(maxA * maxA + 16 * maxA * d - 8 * maxA * d) - maxA);
      const curV = CubismMath.sqrt(
        this._faceVX * this._faceVX + this._faceVY * this._faceVY
      );
      if (curV > maxV2) {
        this._faceVX *= maxV2 / curV;
        this._faceVY *= maxV2 / curV;
      }
    }
    this._faceX += this._faceVX;
    this._faceY += this._faceVY;
  }
  /**
   * X軸の顔の向きの値を取得
   *
   * @return X軸の顔の向きの値（-1.0 ~ 1.0）
   */
  getX() {
    return this._faceX;
  }
  /**
   * Y軸の顔の向きの値を取得
   *
   * @return Y軸の顔の向きの値（-1.0 ~ 1.0）
   */
  getY() {
    return this._faceY;
  }
  /**
   * 顔の向きの目標値を設定
   *
   * @param x X軸の顔の向きの値（-1.0 ~ 1.0）
   * @param y Y軸の顔の向きの値（-1.0 ~ 1.0）
   */
  set(x, y) {
    this._faceTargetX = x;
    this._faceTargetY = y;
  }
  // デルタ時間の積算値[秒]
};
var Live2DCubismFramework15;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismTargetPoint = CubismTargetPoint;
})(Live2DCubismFramework15 || (Live2DCubismFramework15 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/acubismmotion.ts
var ACubismMotion = class {
  /**
   * コンストラクタ
   */
  constructor() {
    /**
     * モーション再生開始コールバックの登録
     *
     * モーション再生開始コールバックを登録する。
     * 以下の状態の際には呼び出されない:
     *   1. 再生中のモーションが「ループ」として設定されているとき
     *   2. コールバックが登録されていない時
     *
     * @param onBeganMotionHandler モーション再生開始コールバック関数
     */
    this.setBeganMotionHandler = (onBeganMotionHandler) => this._onBeganMotion = onBeganMotionHandler;
    /**
     * モーション再生開始コールバックの取得
     *
     * モーション再生開始コールバックを取得する。
     *
     * @return 登録されているモーション再生開始コールバック関数
     */
    this.getBeganMotionHandler = () => this._onBeganMotion;
    /**
     * モーション再生終了コールバックの登録
     *
     * モーション再生終了コールバックを登録する。
     * isFinishedフラグを設定するタイミングで呼び出される。
     * 以下の状態の際には呼び出されない:
     *   1. 再生中のモーションが「ループ」として設定されているとき
     *   2. コールバックが登録されていない時
     *
     * @param onFinishedMotionHandler モーション再生終了コールバック関数
     */
    this.setFinishedMotionHandler = (onFinishedMotionHandler) => this._onFinishedMotion = onFinishedMotionHandler;
    /**
     * モーション再生終了コールバックの取得
     *
     * モーション再生終了コールバックを取得する。
     *
     * @return 登録されているモーション再生終了コールバック関数
     */
    this.getFinishedMotionHandler = () => this._onFinishedMotion;
    this._fadeInSeconds = -1;
    this._fadeOutSeconds = -1;
    this._weight = 1;
    this._offsetSeconds = 0;
    this._isLoop = false;
    this._isLoopFadeIn = true;
    this._previousLoopState = this._isLoop;
    this._firedEventValues = new Array();
  }
  /**
   * インスタンスの破棄
   */
  static delete(motion) {
    motion.release();
    motion = null;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._weight = 0;
  }
  /**
   * モデルのパラメータ
   * @param model 対象のモデル
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  updateParameters(model, motionQueueEntry, userTimeSeconds) {
    if (!motionQueueEntry.isAvailable() || motionQueueEntry.isFinished()) {
      return;
    }
    this.setupMotionQueueEntry(motionQueueEntry, userTimeSeconds);
    const fadeWeight = this.updateFadeWeight(motionQueueEntry, userTimeSeconds);
    this.doUpdateParameters(
      model,
      userTimeSeconds,
      fadeWeight,
      motionQueueEntry
    );
    if (motionQueueEntry.getEndTime() > 0 && motionQueueEntry.getEndTime() < userTimeSeconds) {
      motionQueueEntry.setIsFinished(true);
    }
  }
  /**
   * @brief モデルの再生開始処理
   *
   * モーションの再生を開始するためのセットアップを行う。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  setupMotionQueueEntry(motionQueueEntry, userTimeSeconds) {
    if (motionQueueEntry == null || motionQueueEntry.isStarted()) {
      return;
    }
    if (!motionQueueEntry.isAvailable()) {
      return;
    }
    motionQueueEntry.setIsStarted(true);
    motionQueueEntry.setStartTime(userTimeSeconds - this._offsetSeconds);
    motionQueueEntry.setFadeInStartTime(userTimeSeconds);
    if (motionQueueEntry.getEndTime() < 0) {
      this.adjustEndTime(motionQueueEntry);
    }
    if (motionQueueEntry._motion._onBeganMotion) {
      motionQueueEntry._motion._onBeganMotion(motionQueueEntry._motion);
    }
  }
  /**
   * @brief モデルのウェイト更新
   *
   * モーションのウェイトを更新する。
   *
   * @param[in]   motionQueueEntry    CubismMotionQueueManagerで管理されているモーション
   * @param[in]   userTimeSeconds     デルタ時間の積算値[秒]
   */
  updateFadeWeight(motionQueueEntry, userTimeSeconds) {
    if (motionQueueEntry == null) {
      CubismDebug.print(4 /* LogLevel_Error */, "motionQueueEntry is null.");
    }
    let fadeWeight = this._weight;
    const fadeIn = this._fadeInSeconds == 0 ? 1 : CubismMath.getEasingSine(
      (userTimeSeconds - motionQueueEntry.getFadeInStartTime()) / this._fadeInSeconds
    );
    const fadeOut = this._fadeOutSeconds == 0 || motionQueueEntry.getEndTime() < 0 ? 1 : CubismMath.getEasingSine(
      (motionQueueEntry.getEndTime() - userTimeSeconds) / this._fadeOutSeconds
    );
    fadeWeight = fadeWeight * fadeIn * fadeOut;
    motionQueueEntry.setState(userTimeSeconds, fadeWeight);
    CSM_ASSERT(0 <= fadeWeight && fadeWeight <= 1);
    return fadeWeight;
  }
  /**
   * フェードインの時間を設定する
   * @param fadeInSeconds フェードインにかかる時間[秒]
   */
  setFadeInTime(fadeInSeconds) {
    this._fadeInSeconds = fadeInSeconds;
  }
  /**
   * フェードアウトの時間を設定する
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOutTime(fadeOutSeconds) {
    this._fadeOutSeconds = fadeOutSeconds;
  }
  /**
   * フェードアウトにかかる時間の取得
   * @return フェードアウトにかかる時間[秒]
   */
  getFadeOutTime() {
    return this._fadeOutSeconds;
  }
  /**
   * フェードインにかかる時間の取得
   * @return フェードインにかかる時間[秒]
   */
  getFadeInTime() {
    return this._fadeInSeconds;
  }
  /**
   * モーション適用の重みの設定
   * @param weight 重み（0.0 - 1.0）
   */
  setWeight(weight) {
    this._weight = weight;
  }
  /**
   * モーション適用の重みの取得
   * @return 重み（0.0 - 1.0）
   */
  getWeight() {
    return this._weight;
  }
  /**
   * モーションの長さの取得
   * @return モーションの長さ[秒]
   *
   * @note ループの時は「-1」。
   *       ループでない場合は、オーバーライドする。
   *       正の値の時は取得される時間で終了する。
   *       「-1」の時は外部から停止命令がない限り終わらない処理となる。
   */
  getDuration() {
    return -1;
  }
  /**
   * モーションのループ1回分の長さの取得
   * @return モーションのループ一回分の長さ[秒]
   *
   * @note ループしない場合は、getDuration()と同じ値を返す
   *       ループ一回分の長さが定義できない場合(プログラム的に動き続けるサブクラスなど)の場合は「-1」を返す
   */
  getLoopDuration() {
    return -1;
  }
  /**
   * モーション再生の開始時刻の設定
   * @param offsetSeconds モーション再生の開始時刻[秒]
   */
  setOffsetTime(offsetSeconds) {
    this._offsetSeconds = offsetSeconds;
  }
  /**
   * ループ情報の設定
   * @param loop ループ情報
   */
  setLoop(loop) {
    this._isLoop = loop;
  }
  /**
   * ループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  getLoop() {
    return this._isLoop;
  }
  /**
   * ループ時のフェードイン情報の設定
   * @param loopFadeIn  ループ時のフェードイン情報
   */
  setLoopFadeIn(loopFadeIn) {
    this._isLoopFadeIn = loopFadeIn;
  }
  /**
   * ループ時のフェードイン情報の取得
   *
   * @return  true    する
   * @return  false   しない
   */
  getLoopFadeIn() {
    return this._isLoopFadeIn;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds 前回のイベントチェック時間[秒]
   * @param motionTimeSeconds 今回の再生時間[秒]
   */
  getFiredEvent(beforeCheckTimeSeconds, motionTimeSeconds) {
    return this._firedEventValues;
  }
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @return true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    return false;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @return success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @return success:透明度のId
   */
  getModelOpacityId(index) {
    return null;
  }
  /**
   * 指定時間の透明度の値を返す
   *
   * @return success:モーションの現在時間におけるOpacityの値
   *
   * @note  更新後の値を取るにはUpdateParameters() の後に呼び出す。
   */
  getModelOpacityValue() {
    return 1;
  }
  /**
   * 終了時刻の調整
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  adjustEndTime(motionQueueEntry) {
    const duration = this.getDuration();
    const endTime = duration <= 0 ? -1 : motionQueueEntry.getStartTime() + duration;
    motionQueueEntry.setEndTime(endTime);
  }
};
var Live2DCubismFramework16;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.ACubismMotion = ACubismMotion;
})(Live2DCubismFramework16 || (Live2DCubismFramework16 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismexpressionmotion.ts
var ExpressionKeyFadeIn = "FadeInTime";
var ExpressionKeyFadeOut = "FadeOutTime";
var ExpressionKeyParameters = "Parameters";
var ExpressionKeyId = "Id";
var ExpressionKeyValue = "Value";
var ExpressionKeyBlend = "Blend";
var BlendValueAdd = "Add";
var BlendValueMultiply = "Multiply";
var BlendValueOverwrite = "Overwrite";
var DefaultFadeTime = 1;
var CubismExpressionMotion = class _CubismExpressionMotion extends ACubismMotion {
  static {
    this.DefaultAdditiveValue = 0;
  }
  static {
    // 加算適用の初期値
    this.DefaultMultiplyValue = 1;
  }
  // 乗算適用の初期値
  /**
   * インスタンスを作成する。
   * @param buffer expファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(buffer2, size) {
    const expression = new _CubismExpressionMotion();
    expression.parse(buffer2, size);
    return expression;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model 対象のモデル
   * @param userTimeSeconds デルタ時間の積算値[秒]
   * @param weight モーションの重み
   * @param motionQueueEntry CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(model, userTimeSeconds, weight, motionQueueEntry) {
    for (let i = 0; i < this._parameters.length; ++i) {
      const parameter = this._parameters[i];
      switch (parameter.blendType) {
        case 0 /* Additive */: {
          model.addParameterValueById(
            parameter.parameterId,
            parameter.value,
            weight
          );
          break;
        }
        case 1 /* Multiply */: {
          model.multiplyParameterValueById(
            parameter.parameterId,
            parameter.value,
            weight
          );
          break;
        }
        case 2 /* Overwrite */: {
          model.setParameterValueById(
            parameter.parameterId,
            parameter.value,
            weight
          );
          break;
        }
        default:
          break;
      }
    }
  }
  /**
   * @brief 表情によるモデルのパラメータの計算
   *
   * モデルの表情に関するパラメータを計算する。
   *
   * @param[in]   model                        対象のモデル
   * @param[in]   userTimeSeconds              デルタ時間の積算値[秒]
   * @param[in]   motionQueueEntry             CubismMotionQueueManagerで管理されているモーション
   * @param[in]   expressionParameterValues    モデルに適用する各パラメータの値
   * @param[in]   expressionIndex              表情のインデックス
   * @param[in]   fadeWeight                   表情のウェイト
   */
  calculateExpressionParameters(model, userTimeSeconds, motionQueueEntry, expressionParameterValues, expressionIndex, fadeWeight) {
    if (motionQueueEntry == null || expressionParameterValues == null) {
      return;
    }
    if (!motionQueueEntry.isAvailable()) {
      return;
    }
    for (let i = 0; i < expressionParameterValues.length; ++i) {
      const expressionParameterValue = expressionParameterValues[i];
      if (expressionParameterValue.parameterId == null) {
        continue;
      }
      const currentParameterValue = expressionParameterValue.overwriteValue = model.getParameterValueById(expressionParameterValue.parameterId);
      const expressionParameters = this.getExpressionParameters();
      let parameterIndex = -1;
      for (let j = 0; j < expressionParameters.length; ++j) {
        if (expressionParameterValue.parameterId != expressionParameters[j].parameterId) {
          continue;
        }
        parameterIndex = j;
        break;
      }
      if (parameterIndex < 0) {
        if (expressionIndex == 0) {
          expressionParameterValue.additiveValue = _CubismExpressionMotion.DefaultAdditiveValue;
          expressionParameterValue.multiplyValue = _CubismExpressionMotion.DefaultMultiplyValue;
          expressionParameterValue.overwriteValue = currentParameterValue;
        } else {
          expressionParameterValue.additiveValue = this.calculateValue(
            expressionParameterValue.additiveValue,
            _CubismExpressionMotion.DefaultAdditiveValue,
            fadeWeight
          );
          expressionParameterValue.multiplyValue = this.calculateValue(
            expressionParameterValue.multiplyValue,
            _CubismExpressionMotion.DefaultMultiplyValue,
            fadeWeight
          );
          expressionParameterValue.overwriteValue = this.calculateValue(
            expressionParameterValue.overwriteValue,
            currentParameterValue,
            fadeWeight
          );
        }
        continue;
      }
      const value = expressionParameters[parameterIndex].value;
      let newAdditiveValue, newMultiplyValue, newOverwriteValue;
      switch (expressionParameters[parameterIndex].blendType) {
        case 0 /* Additive */:
          newAdditiveValue = value;
          newMultiplyValue = _CubismExpressionMotion.DefaultMultiplyValue;
          newOverwriteValue = currentParameterValue;
          break;
        case 1 /* Multiply */:
          newAdditiveValue = _CubismExpressionMotion.DefaultAdditiveValue;
          newMultiplyValue = value;
          newOverwriteValue = currentParameterValue;
          break;
        case 2 /* Overwrite */:
          newAdditiveValue = _CubismExpressionMotion.DefaultAdditiveValue;
          newMultiplyValue = _CubismExpressionMotion.DefaultMultiplyValue;
          newOverwriteValue = value;
          break;
        default:
          return;
      }
      if (expressionIndex == 0) {
        expressionParameterValue.additiveValue = newAdditiveValue;
        expressionParameterValue.multiplyValue = newMultiplyValue;
        expressionParameterValue.overwriteValue = newOverwriteValue;
      } else {
        expressionParameterValue.additiveValue = expressionParameterValue.additiveValue * (1 - fadeWeight) + newAdditiveValue * fadeWeight;
        expressionParameterValue.multiplyValue = expressionParameterValue.multiplyValue * (1 - fadeWeight) + newMultiplyValue * fadeWeight;
        expressionParameterValue.overwriteValue = expressionParameterValue.overwriteValue * (1 - fadeWeight) + newOverwriteValue * fadeWeight;
      }
    }
  }
  /**
   * @brief 表情が参照しているパラメータを取得
   *
   * 表情が参照しているパラメータを取得する
   *
   * @return 表情パラメータ
   */
  getExpressionParameters() {
    return this._parameters;
  }
  parse(buffer2, size) {
    const json = CubismJson.create(buffer2, size);
    if (!json) {
      return;
    }
    const root = json.getRoot();
    this.setFadeInTime(
      root.getValueByString(ExpressionKeyFadeIn).toFloat(DefaultFadeTime)
    );
    this.setFadeOutTime(
      root.getValueByString(ExpressionKeyFadeOut).toFloat(DefaultFadeTime)
    );
    const parameterCount = root.getValueByString(ExpressionKeyParameters).getSize();
    let dstIndex = this._parameters.length;
    this._parameters.length += parameterCount;
    for (let i = 0; i < parameterCount; ++i) {
      const param = root.getValueByString(ExpressionKeyParameters).getValueByIndex(i);
      const parameterId = CubismFramework.getIdManager().getId(
        param.getValueByString(ExpressionKeyId).getRawString()
      );
      const value = param.getValueByString(ExpressionKeyValue).toFloat();
      let blendType;
      if (param.getValueByString(ExpressionKeyBlend).isNull() || param.getValueByString(ExpressionKeyBlend).getString() == BlendValueAdd) {
        blendType = 0 /* Additive */;
      } else if (param.getValueByString(ExpressionKeyBlend).getString() == BlendValueMultiply) {
        blendType = 1 /* Multiply */;
      } else if (param.getValueByString(ExpressionKeyBlend).getString() == BlendValueOverwrite) {
        blendType = 2 /* Overwrite */;
      } else {
        blendType = 0 /* Additive */;
      }
      const item = new ExpressionParameter();
      item.parameterId = parameterId;
      item.blendType = blendType;
      item.value = value;
      this._parameters[dstIndex++] = item;
    }
    CubismJson.delete(json);
  }
  /**
   * @brief ブレンド計算
   *
   * 入力された値でブレンド計算をする。
   *
   * @param source 現在の値
   * @param destination 適用する値
   * @param weight ウェイト
   * @return 計算結果
   */
  calculateValue(source, destination, fadeWeight) {
    return source * (1 - fadeWeight) + destination * fadeWeight;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._parameters = new Array();
  }
  // 表情のパラメータ情報リスト
};
var ExpressionBlendType = /* @__PURE__ */ ((ExpressionBlendType2) => {
  ExpressionBlendType2[ExpressionBlendType2["Additive"] = 0] = "Additive";
  ExpressionBlendType2[ExpressionBlendType2["Multiply"] = 1] = "Multiply";
  ExpressionBlendType2[ExpressionBlendType2["Overwrite"] = 2] = "Overwrite";
  return ExpressionBlendType2;
})(ExpressionBlendType || {});
var ExpressionParameter = class {
  // 値
};
var Live2DCubismFramework17;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismExpressionMotion = CubismExpressionMotion;
  Live2DCubismFramework36.ExpressionBlendType = ExpressionBlendType;
  Live2DCubismFramework36.ExpressionParameter = ExpressionParameter;
})(Live2DCubismFramework17 || (Live2DCubismFramework17 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotionqueueentry.ts
var CubismMotionQueueEntry = class {
  /**
   * コンストラクタ
   */
  constructor() {
    this._autoDelete = false;
    this._motion = null;
    this._available = true;
    this._finished = false;
    this._started = false;
    this._startTimeSeconds = -1;
    this._fadeInStartTimeSeconds = 0;
    this._endTimeSeconds = -1;
    this._stateTimeSeconds = 0;
    this._stateWeight = 0;
    this._lastEventCheckSeconds = 0;
    this._motionQueueEntryHandle = this;
    this._fadeOutSeconds = 0;
    this._isTriggeredFadeOut = false;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    if (this._autoDelete && this._motion) {
      ACubismMotion.delete(this._motion);
    }
  }
  /**
   * フェードアウト時間と開始判定の設定
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   */
  setFadeOut(fadeOutSeconds) {
    this._fadeOutSeconds = fadeOutSeconds;
    this._isTriggeredFadeOut = true;
  }
  /**
   * フェードアウトの開始
   * @param fadeOutSeconds フェードアウトにかかる時間[秒]
   * @param userTimeSeconds デルタ時間の積算値[秒]
   */
  startFadeOut(fadeOutSeconds, userTimeSeconds) {
    const newEndTimeSeconds = userTimeSeconds + fadeOutSeconds;
    this._isTriggeredFadeOut = true;
    if (this._endTimeSeconds < 0 || newEndTimeSeconds < this._endTimeSeconds) {
      this._endTimeSeconds = newEndTimeSeconds;
    }
  }
  /**
   * モーションの終了の確認
   *
   * @return true モーションが終了した
   * @return false 終了していない
   */
  isFinished() {
    return this._finished;
  }
  /**
   * モーションの開始の確認
   * @return true モーションが開始した
   * @return false 開始していない
   */
  isStarted() {
    return this._started;
  }
  /**
   * モーションの開始時刻の取得
   * @return モーションの開始時刻[秒]
   */
  getStartTime() {
    return this._startTimeSeconds;
  }
  /**
   * フェードインの開始時刻の取得
   * @return フェードインの開始時刻[秒]
   */
  getFadeInStartTime() {
    return this._fadeInStartTimeSeconds;
  }
  /**
   * フェードインの終了時刻の取得
   * @return フェードインの終了時刻の取得
   */
  getEndTime() {
    return this._endTimeSeconds;
  }
  /**
   * モーションの開始時刻の設定
   * @param startTime モーションの開始時刻
   */
  setStartTime(startTime) {
    this._startTimeSeconds = startTime;
  }
  /**
   * フェードインの開始時刻の設定
   * @param startTime フェードインの開始時刻[秒]
   */
  setFadeInStartTime(startTime) {
    this._fadeInStartTimeSeconds = startTime;
  }
  /**
   * フェードインの終了時刻の設定
   * @param endTime フェードインの終了時刻[秒]
   */
  setEndTime(endTime) {
    this._endTimeSeconds = endTime;
  }
  /**
   * モーションの終了の設定
   * @param f trueならモーションの終了
   */
  setIsFinished(f) {
    this._finished = f;
  }
  /**
   * モーション開始の設定
   * @param f trueならモーションの開始
   */
  setIsStarted(f) {
    this._started = f;
  }
  /**
   * モーションの有効性の確認
   * @return true モーションは有効
   * @return false モーションは無効
   */
  isAvailable() {
    return this._available;
  }
  /**
   * モーションの有効性の設定
   * @param v trueならモーションは有効
   */
  setIsAvailable(v) {
    this._available = v;
  }
  /**
   * モーションの状態の設定
   * @param timeSeconds 現在時刻[秒]
   * @param weight モーション尾重み
   */
  setState(timeSeconds, weight) {
    this._stateTimeSeconds = timeSeconds;
    this._stateWeight = weight;
  }
  /**
   * モーションの現在時刻の取得
   * @return モーションの現在時刻[秒]
   */
  getStateTime() {
    return this._stateTimeSeconds;
  }
  /**
   * モーションの重みの取得
   * @return モーションの重み
   */
  getStateWeight() {
    return this._stateWeight;
  }
  /**
   * 最後にイベントの発火をチェックした時間を取得
   *
   * @return 最後にイベントの発火をチェックした時間[秒]
   */
  getLastCheckEventSeconds() {
    return this._lastEventCheckSeconds;
  }
  /**
   * 最後にイベントをチェックした時間を設定
   * @param checkSeconds 最後にイベントをチェックした時間[秒]
   */
  setLastCheckEventSeconds(checkSeconds) {
    this._lastEventCheckSeconds = checkSeconds;
  }
  /**
   * フェードアウト開始判定の取得
   * @return フェードアウト開始するかどうか
   */
  isTriggeredFadeOut() {
    return this._isTriggeredFadeOut;
  }
  /**
   * フェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getFadeOutSeconds() {
    return this._fadeOutSeconds;
  }
  /**
   * モーションの取得
   *
   * @return モーション
   */
  getCubismMotion() {
    return this._motion;
  }
  // インスタンスごとに一意の値を持つ識別番号
};
var Live2DCubismFramework18;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotionQueueEntry = CubismMotionQueueEntry;
})(Live2DCubismFramework18 || (Live2DCubismFramework18 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotionqueuemanager.ts
var CubismMotionQueueManager = class {
  /**
   * コンストラクタ
   */
  constructor() {
    this._userTimeSeconds = 0;
    this._eventCallBack = null;
    this._eventCustomData = null;
    this._motions = new Array();
  }
  /**
   * デストラクタ
   */
  release() {
    for (let i = 0; i < this._motions.length; ++i) {
      if (this._motions[i]) {
        this._motions[i].release();
        this._motions[i] = null;
      }
    }
    this._motions = null;
  }
  /**
   * 指定したモーションの開始
   *
   * 指定したモーションを開始する。同じタイプのモーションが既にある場合は、既存のモーションに終了フラグを立て、フェードアウトを開始させる。
   *
   * @param   motion          開始するモーション
   * @param   autoDelete      再生が終了したモーションのインスタンスを削除するなら true
   * @param   userTimeSeconds Deprecated: デルタ時間の積算値[秒] 関数内で参照していないため使用は非推奨。
   * @return                      開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotion(motion, autoDelete, userTimeSeconds) {
    if (motion == null) {
      return InvalidMotionQueueEntryHandleValue;
    }
    let motionQueueEntry = null;
    for (let i = 0; i < this._motions.length; ++i) {
      motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        continue;
      }
      motionQueueEntry.setFadeOut(motionQueueEntry._motion.getFadeOutTime());
    }
    motionQueueEntry = new CubismMotionQueueEntry();
    motionQueueEntry._autoDelete = autoDelete;
    motionQueueEntry._motion = motion;
    this._motions.push(motionQueueEntry);
    return motionQueueEntry._motionQueueEntryHandle;
  }
  /**
   * 全てのモーションの終了の確認
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinished() {
    for (let i = 0; i < this._motions.length; ) {
      let motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        this._motions.splice(i, 1);
        continue;
      }
      const motion = motionQueueEntry._motion;
      if (motion == null) {
        motionQueueEntry.release();
        motionQueueEntry = null;
        this._motions.splice(i, 1);
        continue;
      }
      if (!motionQueueEntry.isFinished()) {
        return false;
      } else {
        i++;
      }
    }
    return true;
  }
  /**
   * 指定したモーションの終了の確認
   * @param motionQueueEntryNumber モーションの識別番号
   * @return true 全て終了している
   * @return false 終了していない
   */
  isFinishedByHandle(motionQueueEntryNumber) {
    for (let i = 0; i < this._motions.length; i++) {
      const motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        continue;
      }
      if (motionQueueEntry._motionQueueEntryHandle == motionQueueEntryNumber && !motionQueueEntry.isFinished()) {
        return false;
      }
    }
    return true;
  }
  /**
   * 全てのモーションを停止する
   */
  stopAllMotions() {
    for (let i = 0; i < this._motions.length; i++) {
      const motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        this._motions.splice(i, 1);
        continue;
      }
      motionQueueEntry.release();
      this._motions.splice(i, 1);
      continue;
    }
  }
  /**
   * @brief CubismMotionQueueEntryの配列の取得
   *
   * CubismMotionQueueEntryの配列を取得する。
   *
   * @return  CubismMotionQueueEntryの配列へのポインタ
   *          NULL   見つからなかった
   */
  getCubismMotionQueueEntries() {
    return this._motions;
  }
  /**
     * 指定したCubismMotionQueueEntryの取得
  
     * @param   motionQueueEntryNumber  モーションの識別番号
     * @return  指定したCubismMotionQueueEntry
     * @return  null   見つからなかった
     */
  getCubismMotionQueueEntry(motionQueueEntryNumber) {
    for (let i = 0; i < this._motions.length; i++) {
      const motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        continue;
      }
      if (motionQueueEntry._motionQueueEntryHandle == motionQueueEntryNumber) {
        return motionQueueEntry;
      }
    }
    return null;
  }
  /**
   * イベントを受け取るCallbackの登録
   *
   * @param callback コールバック関数
   * @param customData コールバックに返されるデータ
   */
  setEventCallback(callback, customData = null) {
    this._eventCallBack = callback;
    this._eventCustomData = customData;
  }
  /**
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param   model   対象のモデル
   * @param   userTimeSeconds   デルタ時間の積算値[秒]
   * @return  true    モデルへパラメータ値の反映あり
   * @return  false   モデルへパラメータ値の反映なし(モーションの変化なし)
   */
  doUpdateMotion(model, userTimeSeconds) {
    let updated = false;
    for (let i = 0; i < this._motions.length; ) {
      let motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        this._motions.splice(i, 1);
        continue;
      }
      const motion = motionQueueEntry._motion;
      if (motion == null) {
        motionQueueEntry.release();
        motionQueueEntry = null;
        this._motions.splice(i, 1);
        continue;
      }
      motion.updateParameters(model, motionQueueEntry, userTimeSeconds);
      updated = true;
      const firedList = motion.getFiredEvent(
        motionQueueEntry.getLastCheckEventSeconds() - motionQueueEntry.getStartTime(),
        userTimeSeconds - motionQueueEntry.getStartTime()
      );
      for (let i2 = 0; i2 < firedList.length; ++i2) {
        this._eventCallBack(this, firedList[i2], this._eventCustomData);
      }
      motionQueueEntry.setLastCheckEventSeconds(userTimeSeconds);
      if (motionQueueEntry.isFinished()) {
        motionQueueEntry.release();
        motionQueueEntry = null;
        this._motions.splice(i, 1);
      } else {
        if (motionQueueEntry.isTriggeredFadeOut()) {
          motionQueueEntry.startFadeOut(
            motionQueueEntry.getFadeOutSeconds(),
            userTimeSeconds
          );
        }
        i++;
      }
    }
    return updated;
  }
  // コールバックに戻されるデータ
};
var InvalidMotionQueueEntryHandleValue = -1;
var Live2DCubismFramework19;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotionQueueManager = CubismMotionQueueManager;
  Live2DCubismFramework36.InvalidMotionQueueEntryHandleValue = InvalidMotionQueueEntryHandleValue;
})(Live2DCubismFramework19 || (Live2DCubismFramework19 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismexpressionmotionmanager.ts
var ExpressionParameterValue = class {
  // 上書き値
};
var CubismExpressionMotionManager = class extends CubismMotionQueueManager {
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._expressionParameterValues = new Array();
    this._fadeWeights = new Array();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    if (this._expressionParameterValues) {
      csmDelete(this._expressionParameterValues);
      this._expressionParameterValues = null;
    }
    if (this._fadeWeights) {
      csmDelete(this._fadeWeights);
      this._fadeWeights = null;
    }
  }
  /**
   * @brief 再生中のモーションのウェイトを取得する。
   *
   * @param[in]    index    表情のインデックス
   * @return               表情モーションのウェイト
   */
  getFadeWeight(index) {
    if (index < 0 || this._fadeWeights.length < 1 || index >= this._fadeWeights.length) {
      console.warn(
        "Failed to get the fade weight value. The element at that index does not exist."
      );
      return -1;
    }
    return this._fadeWeights[index];
  }
  /**
   * @brief モーションのウェイトの設定。
   *
   * @param[in]    index    表情のインデックス
   * @param[in]    index    表情モーションのウェイト
   */
  setFadeWeight(index, expressionFadeWeight) {
    if (index < 0 || this._fadeWeights.length < 1 || this._fadeWeights.length <= index) {
      console.warn(
        "Failed to set the fade weight value. The element at that index does not exist."
      );
      return;
    }
    this._fadeWeights[index] = expressionFadeWeight;
  }
  /**
   * @brief モーションの更新
   *
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param[in]   model   対象のモデル
   * @param[in]   deltaTimeSeconds    デルタ時間[秒]
   * @return  true    更新されている
   *          false   更新されていない
   */
  updateMotion(model, deltaTimeSeconds) {
    this._userTimeSeconds += deltaTimeSeconds;
    let updated = false;
    const motions = this.getCubismMotionQueueEntries();
    let expressionWeight = 0;
    let expressionIndex = 0;
    if (this._fadeWeights.length !== motions.length) {
      const difference = motions.length - this._fadeWeights.length;
      let dstIndex = this._fadeWeights.length;
      this._fadeWeights.length += difference;
      for (let i = 0; i < difference; i++) {
        this._fadeWeights[dstIndex++] = 0;
      }
    }
    for (let i = 0; i < this._motions.length; ) {
      const motionQueueEntry = this._motions[i];
      if (motionQueueEntry == null) {
        motions.splice(i, 1);
        continue;
      }
      const expressionMotion = motionQueueEntry.getCubismMotion();
      if (expressionMotion == null) {
        csmDelete(motionQueueEntry);
        motions.splice(i, 1);
        continue;
      }
      const expressionParameters = expressionMotion.getExpressionParameters();
      if (motionQueueEntry.isAvailable()) {
        for (let i2 = 0; i2 < expressionParameters.length; ++i2) {
          if (expressionParameters[i2].parameterId == null) {
            continue;
          }
          let index = -1;
          for (let j = 0; j < this._expressionParameterValues.length; ++j) {
            if (this._expressionParameterValues[j].parameterId != expressionParameters[i2].parameterId) {
              continue;
            }
            index = j;
            break;
          }
          if (index >= 0) {
            continue;
          }
          const item = new ExpressionParameterValue();
          item.parameterId = expressionParameters[i2].parameterId;
          item.additiveValue = CubismExpressionMotion.DefaultAdditiveValue;
          item.multiplyValue = CubismExpressionMotion.DefaultMultiplyValue;
          item.overwriteValue = model.getParameterValueById(item.parameterId);
          this._expressionParameterValues.push(item);
        }
      }
      expressionMotion.setupMotionQueueEntry(
        motionQueueEntry,
        this._userTimeSeconds
      );
      this.setFadeWeight(
        expressionIndex,
        expressionMotion.updateFadeWeight(
          motionQueueEntry,
          this._userTimeSeconds
        )
      );
      expressionMotion.calculateExpressionParameters(
        model,
        this._userTimeSeconds,
        motionQueueEntry,
        this._expressionParameterValues,
        expressionIndex,
        this.getFadeWeight(expressionIndex)
      );
      expressionWeight += expressionMotion.getFadeInTime() == 0 ? 1 : CubismMath.getEasingSine(
        (this._userTimeSeconds - motionQueueEntry.getFadeInStartTime()) / expressionMotion.getFadeInTime()
      );
      updated = true;
      if (motionQueueEntry.isTriggeredFadeOut()) {
        motionQueueEntry.startFadeOut(
          motionQueueEntry.getFadeOutSeconds(),
          this._userTimeSeconds
        );
      }
      ++i;
      ++expressionIndex;
    }
    if (motions.length > 1) {
      const latestFadeWeight = this.getFadeWeight(
        this._fadeWeights.length - 1
      );
      if (latestFadeWeight >= 1) {
        for (let i = motions.length - 2; i >= 0; --i) {
          const motionQueueEntry = motions[i];
          csmDelete(motionQueueEntry);
          motions.splice(i, 1);
          this._fadeWeights.splice(i, 1);
        }
      }
    }
    if (expressionWeight > 1) {
      expressionWeight = 1;
    }
    for (let i = 0; i < this._expressionParameterValues.length; ++i) {
      const expressionParameterValue = this._expressionParameterValues[i];
      model.setParameterValueById(
        expressionParameterValue.parameterId,
        (expressionParameterValue.overwriteValue + expressionParameterValue.additiveValue) * expressionParameterValue.multiplyValue,
        expressionWeight
      );
      expressionParameterValue.additiveValue = CubismExpressionMotion.DefaultAdditiveValue;
      expressionParameterValue.multiplyValue = CubismExpressionMotion.DefaultMultiplyValue;
    }
    return updated;
  }
  ///< 表情の再生開始時刻
};
var Live2DCubismFramework20;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismExpressionMotionManager = CubismExpressionMotionManager;
})(Live2DCubismFramework20 || (Live2DCubismFramework20 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/utils/cubismarrayutils.ts
function updateSize(curArray, newSize, value = null, callPlacementNew = null) {
  const curSize = curArray.length;
  if (curSize < newSize) {
    if (callPlacementNew) {
      for (let i = curArray.length; i < newSize; i++) {
        if (typeof value == "function") {
          curArray[i] = JSON.parse(JSON.stringify(new value()));
        } else {
          curArray[i] = value;
        }
      }
    } else {
      for (let i = curArray.length; i < newSize; i++) {
        curArray[i] = value;
      }
    }
  } else {
    curArray.length = newSize;
  }
}

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotioninternal.ts
var CubismMotionCurveTarget = /* @__PURE__ */ ((CubismMotionCurveTarget2) => {
  CubismMotionCurveTarget2[CubismMotionCurveTarget2["CubismMotionCurveTarget_Model"] = 0] = "CubismMotionCurveTarget_Model";
  CubismMotionCurveTarget2[CubismMotionCurveTarget2["CubismMotionCurveTarget_Parameter"] = 1] = "CubismMotionCurveTarget_Parameter";
  CubismMotionCurveTarget2[CubismMotionCurveTarget2["CubismMotionCurveTarget_PartOpacity"] = 2] = "CubismMotionCurveTarget_PartOpacity";
  return CubismMotionCurveTarget2;
})(CubismMotionCurveTarget || {});
var CubismMotionSegmentType = /* @__PURE__ */ ((CubismMotionSegmentType2) => {
  CubismMotionSegmentType2[CubismMotionSegmentType2["CubismMotionSegmentType_Linear"] = 0] = "CubismMotionSegmentType_Linear";
  CubismMotionSegmentType2[CubismMotionSegmentType2["CubismMotionSegmentType_Bezier"] = 1] = "CubismMotionSegmentType_Bezier";
  CubismMotionSegmentType2[CubismMotionSegmentType2["CubismMotionSegmentType_Stepped"] = 2] = "CubismMotionSegmentType_Stepped";
  CubismMotionSegmentType2[CubismMotionSegmentType2["CubismMotionSegmentType_InverseStepped"] = 3] = "CubismMotionSegmentType_InverseStepped";
  return CubismMotionSegmentType2;
})(CubismMotionSegmentType || {});
var CubismMotionPoint = class {
  constructor() {
    this.time = 0;
    // 時間[秒]
    this.value = 0;
  }
  // 値
};
var CubismMotionSegment = class {
  /**
   * @brief コンストラクタ
   *
   * コンストラクタ。
   */
  constructor() {
    this.evaluate = null;
    this.basePointIndex = 0;
    this.segmentType = 0;
  }
  // セグメントの種類
};
var CubismMotionCurve = class {
  constructor() {
    this.type = 0 /* CubismMotionCurveTarget_Model */;
    this.segmentCount = 0;
    this.baseSegmentIndex = 0;
    this.fadeInTime = 0;
    this.fadeOutTime = 0;
  }
  // フェードアウトにかかる時間[秒]
};
var CubismMotionEvent = class {
  constructor() {
    this.fireTime = 0;
  }
};
var CubismMotionData = class {
  constructor() {
    this.duration = 0;
    this.loop = false;
    this.curveCount = 0;
    this.eventCount = 0;
    this.fps = 0;
    this.curves = new Array();
    this.segments = new Array();
    this.points = new Array();
    this.events = new Array();
  }
  // イベントのリスト
};
var Live2DCubismFramework21;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotionCurve = CubismMotionCurve;
  Live2DCubismFramework36.CubismMotionCurveTarget = CubismMotionCurveTarget;
  Live2DCubismFramework36.CubismMotionData = CubismMotionData;
  Live2DCubismFramework36.CubismMotionEvent = CubismMotionEvent;
  Live2DCubismFramework36.CubismMotionPoint = CubismMotionPoint;
  Live2DCubismFramework36.CubismMotionSegment = CubismMotionSegment;
  Live2DCubismFramework36.CubismMotionSegmentType = CubismMotionSegmentType;
})(Live2DCubismFramework21 || (Live2DCubismFramework21 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotionjson.ts
var Meta = "Meta";
var Duration = "Duration";
var Loop = "Loop";
var AreBeziersRestricted = "AreBeziersRestricted";
var CurveCount = "CurveCount";
var Fps = "Fps";
var TotalSegmentCount = "TotalSegmentCount";
var TotalPointCount = "TotalPointCount";
var Curves = "Curves";
var Target = "Target";
var Id2 = "Id";
var FadeInTime = "FadeInTime";
var FadeOutTime = "FadeOutTime";
var Segments = "Segments";
var UserData = "UserData";
var UserDataCount = "UserDataCount";
var TotalUserDataSize = "TotalUserDataSize";
var Time = "Time";
var Value5 = "Value";
var CubismMotionJson = class {
  /**
   * コンストラクタ
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(buffer2, size) {
    this._json = CubismJson.create(buffer2, size);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    CubismJson.delete(this._json);
  }
  /**
   * モーションの長さを取得する
   * @return モーションの長さ[秒]
   */
  getMotionDuration() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(Duration).toFloat();
  }
  /**
   * モーションのループ情報の取得
   * @return true ループする
   * @return false ループしない
   */
  isMotionLoop() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(Loop).toBoolean();
  }
  /**
   *  motion3.jsonファイルの整合性チェック
   *
   * @return 正常なファイルの場合はtrueを返す。
   */
  hasConsistency() {
    let result = true;
    if (!this._json || !this._json.getRoot()) {
      return false;
    }
    const actualCurveListSize = this._json.getRoot().getValueByString(Curves).getVector().length;
    let actualTotalSegmentCount = 0;
    let actualTotalPointCount = 0;
    for (let curvePosition = 0; curvePosition < actualCurveListSize; ++curvePosition) {
      for (let segmentPosition = 0; segmentPosition < this.getMotionCurveSegmentCount(curvePosition); ) {
        if (segmentPosition == 0) {
          actualTotalPointCount += 1;
          segmentPosition += 2;
        }
        const segment = this.getMotionCurveSegment(
          curvePosition,
          segmentPosition
        );
        switch (segment) {
          case 0 /* CubismMotionSegmentType_Linear */:
            actualTotalPointCount += 1;
            segmentPosition += 3;
            break;
          case 1 /* CubismMotionSegmentType_Bezier */:
            actualTotalPointCount += 3;
            segmentPosition += 7;
            break;
          case 2 /* CubismMotionSegmentType_Stepped */:
            actualTotalPointCount += 1;
            segmentPosition += 3;
            break;
          case 3 /* CubismMotionSegmentType_InverseStepped */:
            actualTotalPointCount += 1;
            segmentPosition += 3;
            break;
          default:
            CSM_ASSERT(0);
            break;
        }
        ++actualTotalSegmentCount;
      }
    }
    if (actualCurveListSize != this.getMotionCurveCount()) {
      CubismLogWarning("The number of curves does not match the metadata.");
      result = false;
    }
    if (actualTotalSegmentCount != this.getMotionTotalSegmentCount()) {
      CubismLogWarning("The number of segment does not match the metadata.");
      result = false;
    }
    if (actualTotalPointCount != this.getMotionTotalPointCount()) {
      CubismLogWarning("The number of point does not match the metadata.");
      result = false;
    }
    return result;
  }
  getEvaluationOptionFlag(flagType) {
    if (0 /* EvaluationOptionFlag_AreBeziersRistricted */ == flagType) {
      return this._json.getRoot().getValueByString(Meta).getValueByString(AreBeziersRestricted).toBoolean();
    }
    return false;
  }
  /**
   * モーションカーブの個数の取得
   * @return モーションカーブの個数
   */
  getMotionCurveCount() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(CurveCount).toInt();
  }
  /**
   * モーションのフレームレートの取得
   * @return フレームレート[FPS]
   */
  getMotionFps() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(Fps).toFloat();
  }
  /**
   * モーションのセグメントの総合計の取得
   * @return モーションのセグメントの取得
   */
  getMotionTotalSegmentCount() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(TotalSegmentCount).toInt();
  }
  /**
   * モーションのカーブの制御店の総合計の取得
   * @return モーションのカーブの制御点の総合計
   */
  getMotionTotalPointCount() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(TotalPointCount).toInt();
  }
  /**
   * モーションのフェードイン時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeInTime() {
    return !this._json.getRoot().getValueByString(Meta).getValueByString(FadeInTime).isNull();
  }
  /**
   * モーションのフェードアウト時間の存在
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionFadeOutTime() {
    return !this._json.getRoot().getValueByString(Meta).getValueByString(FadeOutTime).isNull();
  }
  /**
   * モーションのフェードイン時間の取得
   * @return フェードイン時間[秒]
   */
  getMotionFadeInTime() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(FadeInTime).toFloat();
  }
  /**
   * モーションのフェードアウト時間の取得
   * @return フェードアウト時間[秒]
   */
  getMotionFadeOutTime() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(FadeOutTime).toFloat();
  }
  /**
   * モーションのカーブの種類の取得
   * @param curveIndex カーブのインデックス
   * @return カーブの種類
   */
  getMotionCurveTarget(curveIndex) {
    return this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(Target).getRawString();
  }
  /**
   * モーションのカーブのIDの取得
   * @param curveIndex カーブのインデックス
   * @return カーブのID
   */
  getMotionCurveId(curveIndex) {
    return CubismFramework.getIdManager().getId(
      this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(Id2).getRawString()
    );
  }
  /**
   * モーションのカーブのフェードイン時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeInTime(curveIndex) {
    return !this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(FadeInTime).isNull();
  }
  /**
   * モーションのカーブのフェードアウト時間の存在
   * @param curveIndex カーブのインデックス
   * @return true 存在する
   * @return false 存在しない
   */
  isExistMotionCurveFadeOutTime(curveIndex) {
    return !this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(FadeOutTime).isNull();
  }
  /**
   * モーションのカーブのフェードイン時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードイン時間[秒]
   */
  getMotionCurveFadeInTime(curveIndex) {
    return this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(FadeInTime).toFloat();
  }
  /**
   * モーションのカーブのフェードアウト時間の取得
   * @param curveIndex カーブのインデックス
   * @return フェードアウト時間[秒]
   */
  getMotionCurveFadeOutTime(curveIndex) {
    return this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(FadeOutTime).toFloat();
  }
  /**
   * モーションのカーブのセグメントの個数を取得する
   * @param curveIndex カーブのインデックス
   * @return モーションのカーブのセグメントの個数
   */
  getMotionCurveSegmentCount(curveIndex) {
    return this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(Segments).getVector().length;
  }
  /**
   * モーションのカーブのセグメントの値の取得
   * @param curveIndex カーブのインデックス
   * @param segmentIndex セグメントのインデックス
   * @return セグメントの値
   */
  getMotionCurveSegment(curveIndex, segmentIndex) {
    return this._json.getRoot().getValueByString(Curves).getValueByIndex(curveIndex).getValueByString(Segments).getValueByIndex(segmentIndex).toFloat();
  }
  /**
   * イベントの個数の取得
   * @return イベントの個数
   */
  getEventCount() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(UserDataCount).toInt();
  }
  /**
   *  イベントの総文字数の取得
   * @return イベントの総文字数
   */
  getTotalEventValueSize() {
    return this._json.getRoot().getValueByString(Meta).getValueByString(TotalUserDataSize).toInt();
  }
  /**
   * イベントの時間の取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの時間[秒]
   */
  getEventTime(userDataIndex) {
    return this._json.getRoot().getValueByString(UserData).getValueByIndex(userDataIndex).getValueByString(Time).toFloat();
  }
  /**
   * イベントの取得
   * @param userDataIndex イベントのインデックス
   * @return イベントの文字列
   */
  getEventValue(userDataIndex) {
    return this._json.getRoot().getValueByString(UserData).getValueByIndex(userDataIndex).getValueByString(Value5).getRawString();
  }
  // motion3.jsonのデータ
};
var Live2DCubismFramework22;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotionJson = CubismMotionJson;
})(Live2DCubismFramework22 || (Live2DCubismFramework22 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotion.ts
var EffectNameEyeBlink = "EyeBlink";
var EffectNameLipSync = "LipSync";
var TargetNameModel = "Model";
var TargetNameParameter = "Parameter";
var TargetNamePartOpacity = "PartOpacity";
var IdNameOpacity = "Opacity";
var UseOldBeziersCurveMotion = false;
function lerpPoints(a, b, t) {
  const result = new CubismMotionPoint();
  result.time = a.time + (b.time - a.time) * t;
  result.value = a.value + (b.value - a.value) * t;
  return result;
}
function linearEvaluate(points, time) {
  let t = (time - points[0].time) / (points[1].time - points[0].time);
  if (t < 0) {
    t = 0;
  }
  return points[0].value + (points[1].value - points[0].value) * t;
}
function bezierEvaluate(points, time) {
  let t = (time - points[0].time) / (points[3].time - points[0].time);
  if (t < 0) {
    t = 0;
  }
  const p01 = lerpPoints(points[0], points[1], t);
  const p12 = lerpPoints(points[1], points[2], t);
  const p23 = lerpPoints(points[2], points[3], t);
  const p012 = lerpPoints(p01, p12, t);
  const p123 = lerpPoints(p12, p23, t);
  return lerpPoints(p012, p123, t).value;
}
function bezierEvaluateCardanoInterpretation(points, time) {
  const x = time;
  const x1 = points[0].time;
  const x2 = points[3].time;
  const cx1 = points[1].time;
  const cx2 = points[2].time;
  const a = x2 - 3 * cx2 + 3 * cx1 - x1;
  const b = 3 * cx2 - 6 * cx1 + 3 * x1;
  const c = 3 * cx1 - 3 * x1;
  const d = x1 - x;
  const t = CubismMath.cardanoAlgorithmForBezier(a, b, c, d);
  const p01 = lerpPoints(points[0], points[1], t);
  const p12 = lerpPoints(points[1], points[2], t);
  const p23 = lerpPoints(points[2], points[3], t);
  const p012 = lerpPoints(p01, p12, t);
  const p123 = lerpPoints(p12, p23, t);
  return lerpPoints(p012, p123, t).value;
}
function steppedEvaluate(points, time) {
  return points[0].value;
}
function inverseSteppedEvaluate(points, time) {
  return points[1].value;
}
function evaluateCurve(motionData, index, time, isCorrection, endTime) {
  const curve = motionData.curves[index];
  let target = -1;
  const totalSegmentCount = curve.baseSegmentIndex + curve.segmentCount;
  let pointPosition = 0;
  for (let i = curve.baseSegmentIndex; i < totalSegmentCount; ++i) {
    pointPosition = motionData.segments[i].basePointIndex + (motionData.segments[i].segmentType == 1 /* CubismMotionSegmentType_Bezier */ ? 3 : 1);
    if (motionData.points[pointPosition].time > time) {
      target = i;
      break;
    }
  }
  if (target == -1) {
    if (isCorrection && time < endTime) {
      return correctEndPoint(
        motionData,
        totalSegmentCount - 1,
        motionData.segments[curve.baseSegmentIndex].basePointIndex,
        pointPosition,
        time,
        endTime
      );
    }
    return motionData.points[pointPosition].value;
  }
  const segment = motionData.segments[target];
  return segment.evaluate(
    motionData.points.slice(segment.basePointIndex),
    time
  );
}
function correctEndPoint(motionData, segmentIndex, beginIndex, endIndex, time, endTime) {
  const motionPoint = [
    new CubismMotionPoint(),
    new CubismMotionPoint()
  ];
  {
    const src = motionData.points[endIndex];
    motionPoint[0].time = src.time;
    motionPoint[0].value = src.value;
  }
  {
    const src = motionData.points[beginIndex];
    motionPoint[1].time = endTime;
    motionPoint[1].value = src.value;
  }
  switch (motionData.segments[segmentIndex].segmentType) {
    case 0 /* CubismMotionSegmentType_Linear */:
    case 1 /* CubismMotionSegmentType_Bezier */:
    default:
      return linearEvaluate(motionPoint, time);
    case 2 /* CubismMotionSegmentType_Stepped */:
      return steppedEvaluate(motionPoint, time);
    case 3 /* CubismMotionSegmentType_InverseStepped */:
      return inverseSteppedEvaluate(motionPoint, time);
  }
}
var CubismMotion = class _CubismMotion extends ACubismMotion {
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    // mtnファイルで定義される一連のモーションの長さ
    this._motionBehavior = 1 /* MotionBehavior_V2 */;
    this._sourceFrameRate = 30;
    this._loopDurationSeconds = -1;
    this._isLoop = false;
    this._isLoopFadeIn = true;
    this._lastWeight = 0;
    this._motionData = null;
    this._modelCurveIdEyeBlink = null;
    this._modelCurveIdLipSync = null;
    this._modelCurveIdOpacity = null;
    this._eyeBlinkParameterIds = null;
    this._lipSyncParameterIds = null;
    this._modelOpacity = 1;
    this._debugMode = false;
  }
  /**
   * インスタンスを作成する
   *
   * @param buffer motion3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param onFinishedMotionHandler モーション再生終了時に呼び出されるコールバック関数
   * @param onBeganMotionHandler モーション再生開始時に呼び出されるコールバック関数
   * @param shouldCheckMotionConsistency motion3.json整合性チェックするかどうか
   * @return 作成されたインスタンス
   */
  static create(buffer2, size, onFinishedMotionHandler, onBeganMotionHandler, shouldCheckMotionConsistency = false) {
    const ret = new _CubismMotion();
    ret.parse(buffer2, size, shouldCheckMotionConsistency);
    if (ret._motionData) {
      ret._sourceFrameRate = ret._motionData.fps;
      ret._loopDurationSeconds = ret._motionData.duration;
      ret._onFinishedMotion = onFinishedMotionHandler;
      ret._onBeganMotion = onBeganMotionHandler;
    } else {
      csmDelete(ret);
      return null;
    }
    return ret;
  }
  /**
   * モデルのパラメータの更新の実行
   * @param model             対象のモデル
   * @param userTimeSeconds   現在の時刻[秒]
   * @param fadeWeight        モーションの重み
   * @param motionQueueEntry  CubismMotionQueueManagerで管理されているモーション
   */
  doUpdateParameters(model, userTimeSeconds, fadeWeight, motionQueueEntry) {
    if (this._modelCurveIdEyeBlink == null) {
      this._modelCurveIdEyeBlink = CubismFramework.getIdManager().getId(EffectNameEyeBlink);
    }
    if (this._modelCurveIdLipSync == null) {
      this._modelCurveIdLipSync = CubismFramework.getIdManager().getId(EffectNameLipSync);
    }
    if (this._modelCurveIdOpacity == null) {
      this._modelCurveIdOpacity = CubismFramework.getIdManager().getId(IdNameOpacity);
    }
    if (this._motionBehavior === 1 /* MotionBehavior_V2 */) {
      if (this._previousLoopState !== this._isLoop) {
        this.adjustEndTime(motionQueueEntry);
        this._previousLoopState = this._isLoop;
      }
    }
    let timeOffsetSeconds = userTimeSeconds - motionQueueEntry.getStartTime();
    if (timeOffsetSeconds < 0) {
      timeOffsetSeconds = 0;
    }
    let lipSyncValue = Number.MAX_VALUE;
    let eyeBlinkValue = Number.MAX_VALUE;
    const maxTargetSize = 64;
    let lipSyncFlags = 0;
    let eyeBlinkFlags = 0;
    if (this._eyeBlinkParameterIds.length > maxTargetSize) {
      CubismLogDebug(
        "too many eye blink targets : {0}",
        this._eyeBlinkParameterIds.length
      );
    }
    if (this._lipSyncParameterIds.length > maxTargetSize) {
      CubismLogDebug(
        "too many lip sync targets : {0}",
        this._lipSyncParameterIds.length
      );
    }
    const tmpFadeIn = this._fadeInSeconds <= 0 ? 1 : CubismMath.getEasingSine(
      (userTimeSeconds - motionQueueEntry.getFadeInStartTime()) / this._fadeInSeconds
    );
    const tmpFadeOut = this._fadeOutSeconds <= 0 || motionQueueEntry.getEndTime() < 0 ? 1 : CubismMath.getEasingSine(
      (motionQueueEntry.getEndTime() - userTimeSeconds) / this._fadeOutSeconds
    );
    let value;
    let c, parameterIndex;
    let time = timeOffsetSeconds;
    let duration = this._motionData.duration;
    const isCorrection = this._motionBehavior === 1 /* MotionBehavior_V2 */ && this._isLoop;
    if (this._isLoop) {
      if (this._motionBehavior === 1 /* MotionBehavior_V2 */) {
        duration += 1 / this._motionData.fps;
      }
      while (time > duration) {
        time -= duration;
      }
    }
    const curves = this._motionData.curves;
    for (c = 0; c < this._motionData.curveCount && curves[c].type == 0 /* CubismMotionCurveTarget_Model */; ++c) {
      value = evaluateCurve(this._motionData, c, time, isCorrection, duration);
      if (curves[c].id == this._modelCurveIdEyeBlink) {
        eyeBlinkValue = value;
      } else if (curves[c].id == this._modelCurveIdLipSync) {
        lipSyncValue = value;
      } else if (curves[c].id == this._modelCurveIdOpacity) {
        this._modelOpacity = value;
        model.setModelOapcity(this.getModelOpacityValue());
      }
    }
    let parameterMotionCurveCount = 0;
    for (; c < this._motionData.curveCount && curves[c].type == 1 /* CubismMotionCurveTarget_Parameter */; ++c) {
      parameterMotionCurveCount++;
      parameterIndex = model.getParameterIndex(curves[c].id);
      if (parameterIndex == -1) {
        continue;
      }
      const sourceValue = model.getParameterValueByIndex(parameterIndex);
      value = evaluateCurve(this._motionData, c, time, isCorrection, duration);
      if (eyeBlinkValue != Number.MAX_VALUE) {
        for (let i = 0; i < this._eyeBlinkParameterIds.length && i < maxTargetSize; ++i) {
          if (this._eyeBlinkParameterIds[i] == curves[c].id) {
            value *= eyeBlinkValue;
            eyeBlinkFlags |= 1 << i;
            break;
          }
        }
      }
      if (lipSyncValue != Number.MAX_VALUE) {
        for (let i = 0; i < this._lipSyncParameterIds.length && i < maxTargetSize; ++i) {
          if (this._lipSyncParameterIds[i] == curves[c].id) {
            value += lipSyncValue;
            lipSyncFlags |= 1 << i;
            break;
          }
        }
      }
      if (model.isRepeat(parameterIndex)) {
        value = model.getParameterRepeatValue(parameterIndex, value);
      }
      let v;
      if (curves[c].fadeInTime < 0 && curves[c].fadeOutTime < 0) {
        v = sourceValue + (value - sourceValue) * fadeWeight;
      } else {
        let fin;
        let fout;
        if (curves[c].fadeInTime < 0) {
          fin = tmpFadeIn;
        } else {
          fin = curves[c].fadeInTime == 0 ? 1 : CubismMath.getEasingSine(
            (userTimeSeconds - motionQueueEntry.getFadeInStartTime()) / curves[c].fadeInTime
          );
        }
        if (curves[c].fadeOutTime < 0) {
          fout = tmpFadeOut;
        } else {
          fout = curves[c].fadeOutTime == 0 || motionQueueEntry.getEndTime() < 0 ? 1 : CubismMath.getEasingSine(
            (motionQueueEntry.getEndTime() - userTimeSeconds) / curves[c].fadeOutTime
          );
        }
        const paramWeight = this._weight * fin * fout;
        v = sourceValue + (value - sourceValue) * paramWeight;
      }
      model.setParameterValueByIndex(parameterIndex, v, 1);
    }
    {
      if (eyeBlinkValue != Number.MAX_VALUE) {
        for (let i = 0; i < this._eyeBlinkParameterIds.length && i < maxTargetSize; ++i) {
          const sourceValue = model.getParameterValueById(
            this._eyeBlinkParameterIds[i]
          );
          if (eyeBlinkFlags >> i & 1) {
            continue;
          }
          const v = sourceValue + (eyeBlinkValue - sourceValue) * fadeWeight;
          model.setParameterValueById(this._eyeBlinkParameterIds[i], v);
        }
      }
      if (lipSyncValue != Number.MAX_VALUE) {
        for (let i = 0; i < this._lipSyncParameterIds.length && i < maxTargetSize; ++i) {
          const sourceValue = model.getParameterValueById(
            this._lipSyncParameterIds[i]
          );
          if (lipSyncFlags >> i & 1) {
            continue;
          }
          const v = sourceValue + (lipSyncValue - sourceValue) * fadeWeight;
          model.setParameterValueById(this._lipSyncParameterIds[i], v);
        }
      }
    }
    for (; c < this._motionData.curveCount && curves[c].type == 2 /* CubismMotionCurveTarget_PartOpacity */; ++c) {
      parameterIndex = model.getParameterIndex(curves[c].id);
      if (parameterIndex == -1) {
        continue;
      }
      value = evaluateCurve(this._motionData, c, time, isCorrection, duration);
      model.setParameterValueByIndex(parameterIndex, value);
    }
    if (timeOffsetSeconds >= duration) {
      if (this._isLoop) {
        this.updateForNextLoop(motionQueueEntry, userTimeSeconds, time);
      } else {
        if (this._onFinishedMotion) {
          this._onFinishedMotion(this);
        }
        motionQueueEntry.setIsFinished(true);
      }
    }
    this._lastWeight = fadeWeight;
  }
  /**
   * Sets the version of the Motion Behavior.
   *
   * @param Specifies the version of the Motion Behavior.
   */
  setMotionBehavior(motionBehavior) {
    this._motionBehavior = motionBehavior;
  }
  /**
   * Gets the version of the Motion Behavior.
   *
   * @return Returns the version of the Motion Behavior.
   */
  getMotionBehavior() {
    return this._motionBehavior;
  }
  /**
   * モーションの長さを取得する。
   *
   * @return  モーションの長さ[秒]
   */
  getDuration() {
    return this._isLoop ? -1 : this._loopDurationSeconds;
  }
  /**
   * モーションのループ時の長さを取得する。
   *
   * @return  モーションのループ時の長さ[秒]
   */
  getLoopDuration() {
    return this._loopDurationSeconds;
  }
  /**
   * パラメータに対するフェードインの時間を設定する。
   *
   * @param parameterId     パラメータID
   * @param value           フェードインにかかる時間[秒]
   */
  setParameterFadeInTime(parameterId, value) {
    const curves = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i) {
      if (parameterId == curves[i].id) {
        curves[i].fadeInTime = value;
        return;
      }
    }
  }
  /**
   * パラメータに対するフェードアウトの時間の設定
   * @param parameterId     パラメータID
   * @param value           フェードアウトにかかる時間[秒]
   */
  setParameterFadeOutTime(parameterId, value) {
    const curves = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i) {
      if (parameterId == curves[i].id) {
        curves[i].fadeOutTime = value;
        return;
      }
    }
  }
  /**
   * パラメータに対するフェードインの時間の取得
   * @param    parameterId     パラメータID
   * @return   フェードインにかかる時間[秒]
   */
  getParameterFadeInTime(parameterId) {
    const curves = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i) {
      if (parameterId == curves[i].id) {
        return curves[i].fadeInTime;
      }
    }
    return -1;
  }
  /**
   * パラメータに対するフェードアウトの時間を取得
   *
   * @param   parameterId     パラメータID
   * @return   フェードアウトにかかる時間[秒]
   */
  getParameterFadeOutTime(parameterId) {
    const curves = this._motionData.curves;
    for (let i = 0; i < this._motionData.curveCount; ++i) {
      if (parameterId == curves[i].id) {
        return curves[i].fadeOutTime;
      }
    }
    return -1;
  }
  /**
   * 自動エフェクトがかかっているパラメータIDリストの設定
   * @param eyeBlinkParameterIds    自動まばたきがかかっているパラメータIDのリスト
   * @param lipSyncParameterIds     リップシンクがかかっているパラメータIDのリスト
   */
  setEffectIds(eyeBlinkParameterIds, lipSyncParameterIds) {
    this._eyeBlinkParameterIds = eyeBlinkParameterIds;
    this._lipSyncParameterIds = lipSyncParameterIds;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._motionData = void 0;
    this._motionData = null;
  }
  /**
   *
   * @param motionQueueEntry
   * @param userTimeSeconds
   * @param time
   */
  updateForNextLoop(motionQueueEntry, userTimeSeconds, time) {
    switch (this._motionBehavior) {
      case 1 /* MotionBehavior_V2 */:
      default:
        motionQueueEntry.setStartTime(userTimeSeconds - time);
        if (this._isLoopFadeIn) {
          motionQueueEntry.setFadeInStartTime(userTimeSeconds - time);
        }
        if (this._onFinishedMotion != null) {
          this._onFinishedMotion(this);
        }
        break;
      case 0 /* MotionBehavior_V1 */:
        motionQueueEntry.setStartTime(userTimeSeconds);
        if (this._isLoopFadeIn) {
          motionQueueEntry.setFadeInStartTime(userTimeSeconds);
        }
        break;
    }
  }
  /**
   * motion3.jsonをパースする。
   *
   * @param motionJson  motion3.jsonが読み込まれているバッファ
   * @param size        バッファのサイズ
   * @param shouldCheckMotionConsistency motion3.json整合性チェックするかどうか
   */
  parse(motionJson, size, shouldCheckMotionConsistency = false) {
    let json = new CubismMotionJson(motionJson, size);
    if (!json) {
      json.release();
      json = void 0;
      return;
    }
    if (shouldCheckMotionConsistency) {
      const consistency = json.hasConsistency();
      if (!consistency) {
        json.release();
        CubismLogError("Inconsistent motion3.json.");
        return;
      }
    }
    this._motionData = new CubismMotionData();
    this._motionData.duration = json.getMotionDuration();
    this._motionData.loop = json.isMotionLoop();
    this._motionData.curveCount = json.getMotionCurveCount();
    this._motionData.fps = json.getMotionFps();
    this._motionData.eventCount = json.getEventCount();
    const areBeziersRestructed = json.getEvaluationOptionFlag(
      0 /* EvaluationOptionFlag_AreBeziersRistricted */
    );
    if (json.isExistMotionFadeInTime()) {
      this._fadeInSeconds = json.getMotionFadeInTime() < 0 ? 1 : json.getMotionFadeInTime();
    } else {
      this._fadeInSeconds = 1;
    }
    if (json.isExistMotionFadeOutTime()) {
      this._fadeOutSeconds = json.getMotionFadeOutTime() < 0 ? 1 : json.getMotionFadeOutTime();
    } else {
      this._fadeOutSeconds = 1;
    }
    updateSize(
      this._motionData.curves,
      this._motionData.curveCount,
      CubismMotionCurve,
      true
    );
    updateSize(
      this._motionData.segments,
      json.getMotionTotalSegmentCount(),
      CubismMotionSegment,
      true
    );
    updateSize(
      this._motionData.points,
      json.getMotionTotalPointCount(),
      CubismMotionPoint,
      true
    );
    updateSize(
      this._motionData.events,
      this._motionData.eventCount,
      CubismMotionEvent,
      true
    );
    let totalPointCount = 0;
    let totalSegmentCount = 0;
    for (let curveCount = 0; curveCount < this._motionData.curveCount; ++curveCount) {
      if (json.getMotionCurveTarget(curveCount) == TargetNameModel) {
        this._motionData.curves[curveCount].type = 0 /* CubismMotionCurveTarget_Model */;
      } else if (json.getMotionCurveTarget(curveCount) == TargetNameParameter) {
        this._motionData.curves[curveCount].type = 1 /* CubismMotionCurveTarget_Parameter */;
      } else if (json.getMotionCurveTarget(curveCount) == TargetNamePartOpacity) {
        this._motionData.curves[curveCount].type = 2 /* CubismMotionCurveTarget_PartOpacity */;
      } else {
        CubismLogWarning(
          'Warning : Unable to get segment type from Curve! The number of "CurveCount" may be incorrect!'
        );
      }
      this._motionData.curves[curveCount].id = json.getMotionCurveId(curveCount);
      this._motionData.curves[curveCount].baseSegmentIndex = totalSegmentCount;
      this._motionData.curves[curveCount].fadeInTime = json.isExistMotionCurveFadeInTime(curveCount) ? json.getMotionCurveFadeInTime(curveCount) : -1;
      this._motionData.curves[curveCount].fadeOutTime = json.isExistMotionCurveFadeOutTime(curveCount) ? json.getMotionCurveFadeOutTime(curveCount) : -1;
      for (let segmentPosition = 0; segmentPosition < json.getMotionCurveSegmentCount(curveCount); ) {
        if (segmentPosition == 0) {
          this._motionData.segments[totalSegmentCount].basePointIndex = totalPointCount;
          this._motionData.points[totalPointCount].time = json.getMotionCurveSegment(curveCount, segmentPosition);
          this._motionData.points[totalPointCount].value = json.getMotionCurveSegment(curveCount, segmentPosition + 1);
          totalPointCount += 1;
          segmentPosition += 2;
        } else {
          this._motionData.segments[totalSegmentCount].basePointIndex = totalPointCount - 1;
        }
        const segment = json.getMotionCurveSegment(
          curveCount,
          segmentPosition
        );
        const segmentType = segment;
        switch (segmentType) {
          case 0 /* CubismMotionSegmentType_Linear */: {
            this._motionData.segments[totalSegmentCount].segmentType = 0 /* CubismMotionSegmentType_Linear */;
            this._motionData.segments[totalSegmentCount].evaluate = linearEvaluate;
            this._motionData.points[totalPointCount].time = json.getMotionCurveSegment(curveCount, segmentPosition + 1);
            this._motionData.points[totalPointCount].value = json.getMotionCurveSegment(curveCount, segmentPosition + 2);
            totalPointCount += 1;
            segmentPosition += 3;
            break;
          }
          case 1 /* CubismMotionSegmentType_Bezier */: {
            this._motionData.segments[totalSegmentCount].segmentType = 1 /* CubismMotionSegmentType_Bezier */;
            if (areBeziersRestructed || UseOldBeziersCurveMotion) {
              this._motionData.segments[totalSegmentCount].evaluate = bezierEvaluate;
            } else {
              this._motionData.segments[totalSegmentCount].evaluate = bezierEvaluateCardanoInterpretation;
            }
            this._motionData.points[totalPointCount].time = json.getMotionCurveSegment(curveCount, segmentPosition + 1);
            this._motionData.points[totalPointCount].value = json.getMotionCurveSegment(curveCount, segmentPosition + 2);
            this._motionData.points[totalPointCount + 1].time = json.getMotionCurveSegment(curveCount, segmentPosition + 3);
            this._motionData.points[totalPointCount + 1].value = json.getMotionCurveSegment(curveCount, segmentPosition + 4);
            this._motionData.points[totalPointCount + 2].time = json.getMotionCurveSegment(curveCount, segmentPosition + 5);
            this._motionData.points[totalPointCount + 2].value = json.getMotionCurveSegment(curveCount, segmentPosition + 6);
            totalPointCount += 3;
            segmentPosition += 7;
            break;
          }
          case 2 /* CubismMotionSegmentType_Stepped */: {
            this._motionData.segments[totalSegmentCount].segmentType = 2 /* CubismMotionSegmentType_Stepped */;
            this._motionData.segments[totalSegmentCount].evaluate = steppedEvaluate;
            this._motionData.points[totalPointCount].time = json.getMotionCurveSegment(curveCount, segmentPosition + 1);
            this._motionData.points[totalPointCount].value = json.getMotionCurveSegment(curveCount, segmentPosition + 2);
            totalPointCount += 1;
            segmentPosition += 3;
            break;
          }
          case 3 /* CubismMotionSegmentType_InverseStepped */: {
            this._motionData.segments[totalSegmentCount].segmentType = 3 /* CubismMotionSegmentType_InverseStepped */;
            this._motionData.segments[totalSegmentCount].evaluate = inverseSteppedEvaluate;
            this._motionData.points[totalPointCount].time = json.getMotionCurveSegment(curveCount, segmentPosition + 1);
            this._motionData.points[totalPointCount].value = json.getMotionCurveSegment(curveCount, segmentPosition + 2);
            totalPointCount += 1;
            segmentPosition += 3;
            break;
          }
          default: {
            CSM_ASSERT(0);
            break;
          }
        }
        ++this._motionData.curves[curveCount].segmentCount;
        ++totalSegmentCount;
      }
    }
    for (let userdatacount = 0; userdatacount < json.getEventCount(); ++userdatacount) {
      this._motionData.events[userdatacount].fireTime = json.getEventTime(userdatacount);
      this._motionData.events[userdatacount].value = json.getEventValue(userdatacount);
    }
    json.release();
    json = void 0;
    json = null;
  }
  /**
   * モデルのパラメータ更新
   *
   * イベント発火のチェック。
   * 入力する時間は呼ばれるモーションタイミングを０とした秒数で行う。
   *
   * @param beforeCheckTimeSeconds   前回のイベントチェック時間[秒]
   * @param motionTimeSeconds        今回の再生時間[秒]
   */
  getFiredEvent(beforeCheckTimeSeconds, motionTimeSeconds) {
    updateSize(this._firedEventValues, 0);
    for (let u = 0; u < this._motionData.eventCount; ++u) {
      if (this._motionData.events[u].fireTime > beforeCheckTimeSeconds && this._motionData.events[u].fireTime <= motionTimeSeconds) {
        this._firedEventValues.push(this._motionData.events[u].value);
      }
    }
    return this._firedEventValues;
  }
  /**
   * 透明度のカーブが存在するかどうかを確認する
   *
   * @return true  -> キーが存在する
   *          false -> キーが存在しない
   */
  isExistModelOpacity() {
    for (let i = 0; i < this._motionData.curveCount; i++) {
      const curve = this._motionData.curves[i];
      if (curve.type != 0 /* CubismMotionCurveTarget_Model */) {
        continue;
      }
      if (curve.id.getString().localeCompare(IdNameOpacity) == 0) {
        return true;
      }
    }
    return false;
  }
  /**
   * 透明度のカーブのインデックスを返す
   *
   * @return success:透明度のカーブのインデックス
   */
  getModelOpacityIndex() {
    if (this.isExistModelOpacity()) {
      for (let i = 0; i < this._motionData.curveCount; i++) {
        const curve = this._motionData.curves[i];
        if (curve.type != 0 /* CubismMotionCurveTarget_Model */) {
          continue;
        }
        if (curve.id.getString().localeCompare(IdNameOpacity) == 0) {
          return i;
        }
      }
    }
    return -1;
  }
  /**
   * 透明度のIdを返す
   *
   * @param index モーションカーブのインデックス
   * @return success:透明度のカーブのインデックス
   */
  getModelOpacityId(index) {
    if (index != -1) {
      const curve = this._motionData.curves[index];
      if (curve.type == 0 /* CubismMotionCurveTarget_Model */) {
        if (curve.id.getString().localeCompare(IdNameOpacity) == 0) {
          return CubismFramework.getIdManager().getId(curve.id.getString());
        }
      }
    }
    return null;
  }
  /**
   * 現在時間の透明度の値を返す
   *
   * @return success:モーションの当該時間におけるOpacityの値
   */
  getModelOpacityValue() {
    return this._modelOpacity;
  }
  /**
   * デバッグ用フラグを設定する
   *
   * @param debugMode デバッグモードの有効・無効
   */
  setDebugMode(debugMode) {
    this._debugMode = debugMode;
  }
  // デバッグモードかどうか
};
var Live2DCubismFramework23;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotion = CubismMotion;
})(Live2DCubismFramework23 || (Live2DCubismFramework23 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/motion/cubismmotionmanager.ts
var CubismMotionManager = class extends CubismMotionQueueManager {
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._currentPriority = 0;
    this._reservePriority = 0;
  }
  /**
   * 再生中のモーションの優先度の取得
   * @return  モーションの優先度
   */
  getCurrentPriority() {
    return this._currentPriority;
  }
  /**
   * 予約中のモーションの優先度を取得する。
   * @return  モーションの優先度
   */
  getReservePriority() {
    return this._reservePriority;
  }
  /**
   * 予約中のモーションの優先度を設定する。
   * @param   val     優先度
   */
  setReservePriority(val) {
    this._reservePriority = val;
  }
  /**
   * 優先度を設定してモーションを開始する。
   *
   * @param motion          モーション
   * @param autoDelete      再生が狩猟したモーションのインスタンスを削除するならtrue
   * @param priority        優先度
   * @return                開始したモーションの識別番号を返す。個別のモーションが終了したか否かを判定するIsFinished()の引数で使用する。開始できない時は「-1」
   */
  startMotionPriority(motion, autoDelete, priority) {
    if (priority == this._reservePriority) {
      this._reservePriority = 0;
    }
    this._currentPriority = priority;
    return super.startMotion(motion, autoDelete);
  }
  /**
   * モーションを更新して、モデルにパラメータ値を反映する。
   *
   * @param model   対象のモデル
   * @param deltaTimeSeconds    デルタ時間[秒]
   * @return  true    更新されている
   * @return  false   更新されていない
   */
  updateMotion(model, deltaTimeSeconds) {
    this._userTimeSeconds += deltaTimeSeconds;
    const updated = super.doUpdateMotion(model, this._userTimeSeconds);
    if (this.isFinished()) {
      this._currentPriority = 0;
    }
    return updated;
  }
  /**
   * モーションを予約する。
   *
   * @param   priority    優先度
   * @return  true    予約できた
   * @return  false   予約できなかった
   */
  reserveMotion(priority) {
    if (priority <= this._reservePriority || priority <= this._currentPriority) {
      return false;
    }
    this._reservePriority = priority;
    return true;
  }
  // 再生予定のモーションの優先度。再生中は0になる。モーションファイルを別スレッドで読み込むときの機能。
};
var Live2DCubismFramework24;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMotionManager = CubismMotionManager;
})(Live2DCubismFramework24 || (Live2DCubismFramework24 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/physics/cubismphysicsinternal.ts
var CubismPhysicsTargetType = /* @__PURE__ */ ((CubismPhysicsTargetType2) => {
  CubismPhysicsTargetType2[CubismPhysicsTargetType2["CubismPhysicsTargetType_Parameter"] = 0] = "CubismPhysicsTargetType_Parameter";
  return CubismPhysicsTargetType2;
})(CubismPhysicsTargetType || {});
var CubismPhysicsSource = /* @__PURE__ */ ((CubismPhysicsSource2) => {
  CubismPhysicsSource2[CubismPhysicsSource2["CubismPhysicsSource_X"] = 0] = "CubismPhysicsSource_X";
  CubismPhysicsSource2[CubismPhysicsSource2["CubismPhysicsSource_Y"] = 1] = "CubismPhysicsSource_Y";
  CubismPhysicsSource2[CubismPhysicsSource2["CubismPhysicsSource_Angle"] = 2] = "CubismPhysicsSource_Angle";
  return CubismPhysicsSource2;
})(CubismPhysicsSource || {});
var PhysicsJsonEffectiveForces = class {
  constructor() {
    this.gravity = new CubismVector2(0, 0);
    this.wind = new CubismVector2(0, 0);
  }
  // 風
};
var CubismPhysicsParameter = class {
  // 適用先の種類
};
var CubismPhysicsNormalization = class {
  // デフォルト値
};
var CubismPhysicsParticle = class {
  constructor() {
    this.initialPosition = new CubismVector2(0, 0);
    this.position = new CubismVector2(0, 0);
    this.lastPosition = new CubismVector2(0, 0);
    this.lastGravity = new CubismVector2(0, 0);
    this.force = new CubismVector2(0, 0);
    this.velocity = new CubismVector2(0, 0);
  }
  // 現在の速度
};
var CubismPhysicsSubRig = class {
  constructor() {
    this.normalizationPosition = new CubismPhysicsNormalization();
    this.normalizationAngle = new CubismPhysicsNormalization();
  }
  // 正規化された角度
};
var CubismPhysicsInput = class {
  constructor() {
    this.source = new CubismPhysicsParameter();
  }
  // 正規化されたパラメータ値の取得関数
};
var CubismPhysicsOutput = class {
  constructor() {
    this.destination = new CubismPhysicsParameter();
    this.translationScale = new CubismVector2(0, 0);
  }
  // 物理演算のスケール値の取得関数
};
var CubismPhysicsRig = class {
  constructor() {
    this.settings = new Array();
    this.inputs = new Array();
    this.outputs = new Array();
    this.particles = new Array();
    this.gravity = new CubismVector2(0, 0);
    this.wind = new CubismVector2(0, 0);
    this.fps = 0;
  }
  //物理演算動作FPS
};
var Live2DCubismFramework25;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismPhysicsInput = CubismPhysicsInput;
  Live2DCubismFramework36.CubismPhysicsNormalization = CubismPhysicsNormalization;
  Live2DCubismFramework36.CubismPhysicsOutput = CubismPhysicsOutput;
  Live2DCubismFramework36.CubismPhysicsParameter = CubismPhysicsParameter;
  Live2DCubismFramework36.CubismPhysicsParticle = CubismPhysicsParticle;
  Live2DCubismFramework36.CubismPhysicsRig = CubismPhysicsRig;
  Live2DCubismFramework36.CubismPhysicsSource = CubismPhysicsSource;
  Live2DCubismFramework36.CubismPhysicsSubRig = CubismPhysicsSubRig;
  Live2DCubismFramework36.CubismPhysicsTargetType = CubismPhysicsTargetType;
  Live2DCubismFramework36.PhysicsJsonEffectiveForces = PhysicsJsonEffectiveForces;
})(Live2DCubismFramework25 || (Live2DCubismFramework25 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/physics/cubismphysicsjson.ts
var Position = "Position";
var X = "X";
var Y = "Y";
var Angle = "Angle";
var Type = "Type";
var Id3 = "Id";
var Meta2 = "Meta";
var EffectiveForces = "EffectiveForces";
var TotalInputCount = "TotalInputCount";
var TotalOutputCount = "TotalOutputCount";
var PhysicsSettingCount = "PhysicsSettingCount";
var Gravity = "Gravity";
var Wind = "Wind";
var VertexCount = "VertexCount";
var Fps2 = "Fps";
var PhysicsSettings = "PhysicsSettings";
var Normalization = "Normalization";
var Minimum = "Minimum";
var Maximum = "Maximum";
var Default = "Default";
var Reflect = "Reflect";
var Weight = "Weight";
var Input = "Input";
var Source = "Source";
var Output = "Output";
var Scale = "Scale";
var VertexIndex = "VertexIndex";
var Destination = "Destination";
var Vertices = "Vertices";
var Mobility = "Mobility";
var Delay = "Delay";
var Radius = "Radius";
var Acceleration = "Acceleration";
var CubismPhysicsJson = class {
  /**
   * コンストラクタ
   * @param buffer physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  constructor(buffer2, size) {
    this._json = CubismJson.create(buffer2, size);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    CubismJson.delete(this._json);
  }
  /**
   * 重力の取得
   * @return 重力
   */
  getGravity() {
    const ret = new CubismVector2(0, 0);
    ret.x = this._json.getRoot().getValueByString(Meta2).getValueByString(EffectiveForces).getValueByString(Gravity).getValueByString(X).toFloat();
    ret.y = this._json.getRoot().getValueByString(Meta2).getValueByString(EffectiveForces).getValueByString(Gravity).getValueByString(Y).toFloat();
    return ret;
  }
  /**
   * 風の取得
   * @return 風
   */
  getWind() {
    const ret = new CubismVector2(0, 0);
    ret.x = this._json.getRoot().getValueByString(Meta2).getValueByString(EffectiveForces).getValueByString(Wind).getValueByString(X).toFloat();
    ret.y = this._json.getRoot().getValueByString(Meta2).getValueByString(EffectiveForces).getValueByString(Wind).getValueByString(Y).toFloat();
    return ret;
  }
  /**
   * 物理演算設定FPSの取得
   * @return 物理演算設定FPS
   */
  getFps() {
    return this._json.getRoot().getValueByString(Meta2).getValueByString(Fps2).toFloat(0);
  }
  /**
   * 物理店の管理の個数の取得
   * @return 物理店の管理の個数
   */
  getSubRigCount() {
    return this._json.getRoot().getValueByString(Meta2).getValueByString(PhysicsSettingCount).toInt();
  }
  /**
   * 入力の総合計の取得
   * @return 入力の総合計
   */
  getTotalInputCount() {
    return this._json.getRoot().getValueByString(Meta2).getValueByString(TotalInputCount).toInt();
  }
  /**
   * 出力の総合計の取得
   * @return 出力の総合計
   */
  getTotalOutputCount() {
    return this._json.getRoot().getValueByString(Meta2).getValueByString(TotalOutputCount).toInt();
  }
  /**
   * 物理点の個数の取得
   * @return 物理点の個数
   */
  getVertexCount() {
    return this._json.getRoot().getValueByString(Meta2).getValueByString(VertexCount).toInt();
  }
  /**
   * 正規化された位置の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最小値
   */
  getNormalizationPositionMinimumValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Position).getValueByString(Minimum).toFloat();
  }
  /**
   * 正規化された位置の最大値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置の最大値
   */
  getNormalizationPositionMaximumValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Position).getValueByString(Maximum).toFloat();
  }
  /**
   * 正規化された位置のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された位置のデフォルト値
   */
  getNormalizationPositionDefaultValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Position).getValueByString(Default).toFloat();
  }
  /**
   * 正規化された角度の最小値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度の最小値
   */
  getNormalizationAngleMinimumValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Angle).getValueByString(Minimum).toFloat();
  }
  /**
   * 正規化された角度の最大値の取得
   * @param physicsSettingIndex
   * @return 正規化された角度の最大値
   */
  getNormalizationAngleMaximumValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Angle).getValueByString(Maximum).toFloat();
  }
  /**
   * 正規化された角度のデフォルト値の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 正規化された角度のデフォルト値
   */
  getNormalizationAngleDefaultValue(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Normalization).getValueByString(Angle).getValueByString(Default).toFloat();
  }
  /**
   * 入力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 入力の個数
   */
  getInputCount(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Input).getVector().length;
  }
  /**
   * 入力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の重み
   */
  getInputWeight(physicsSettingIndex, inputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Input).getValueByIndex(inputIndex).getValueByString(Weight).toFloat();
  }
  /**
   * 入力の反転の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の反転
   */
  getInputReflect(physicsSettingIndex, inputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Input).getValueByIndex(inputIndex).getValueByString(Reflect).toBoolean();
  }
  /**
   * 入力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力の種類
   */
  getInputType(physicsSettingIndex, inputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Input).getValueByIndex(inputIndex).getValueByString(Type).getRawString();
  }
  /**
   * 入力元のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param inputIndex 入力のインデックス
   * @return 入力元のID
   */
  getInputSourceId(physicsSettingIndex, inputIndex) {
    return CubismFramework.getIdManager().getId(
      this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Input).getValueByIndex(inputIndex).getValueByString(Source).getValueByString(Id3).getRawString()
    );
  }
  /**
   * 出力の個数の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @return 出力の個数
   */
  getOutputCount(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getVector().length;
  }
  /**
   * 出力の物理点のインデックスの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の物理点のインデックス
   */
  getOutputVertexIndex(physicsSettingIndex, outputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(VertexIndex).toInt();
  }
  /**
   * 出力の角度のスケールを取得する
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の角度のスケール
   */
  getOutputAngleScale(physicsSettingIndex, outputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(Scale).toFloat();
  }
  /**
   * 出力の重みの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の重み
   */
  getOutputWeight(physicsSettingIndex, outputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(Weight).toFloat();
  }
  /**
   * 出力先のIDの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力先のID
   */
  getOutputDestinationId(physicsSettingIndex, outputIndex) {
    return CubismFramework.getIdManager().getId(
      this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(Destination).getValueByString(Id3).getRawString()
    );
  }
  /**
   * 出力の種類の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の種類
   */
  getOutputType(physicsSettingIndex, outputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(Type).getRawString();
  }
  /**
   * 出力の反転の取得
   * @param physicsSettingIndex 物理演算のインデックス
   * @param outputIndex 出力のインデックス
   * @return 出力の反転
   */
  getOutputReflect(physicsSettingIndex, outputIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Output).getValueByIndex(outputIndex).getValueByString(Reflect).toBoolean();
  }
  /**
   * 物理点の個数の取得
   * @param physicsSettingIndex 物理演算男設定のインデックス
   * @return 物理点の個数
   */
  getParticleCount(physicsSettingIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getVector().length;
  }
  /**
   * 物理点の動きやすさの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の動きやすさ
   */
  getParticleMobility(physicsSettingIndex, vertexIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Mobility).toFloat();
  }
  /**
   * 物理点の遅れの取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の遅れ
   */
  getParticleDelay(physicsSettingIndex, vertexIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Delay).toFloat();
  }
  /**
   * 物理点の加速度の取得
   * @param physicsSettingIndex 物理演算の設定
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の加速度
   */
  getParticleAcceleration(physicsSettingIndex, vertexIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Acceleration).toFloat();
  }
  /**
   * 物理点の距離の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexIndex 物理点のインデックス
   * @return 物理点の距離
   */
  getParticleRadius(physicsSettingIndex, vertexIndex) {
    return this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Radius).toFloat();
  }
  /**
   * 物理点の位置の取得
   * @param physicsSettingIndex 物理演算の設定のインデックス
   * @param vertexInde 物理点のインデックス
   * @return 物理点の位置
   */
  getParticlePosition(physicsSettingIndex, vertexIndex) {
    const ret = new CubismVector2(0, 0);
    ret.x = this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Position).getValueByString(X).toFloat();
    ret.y = this._json.getRoot().getValueByString(PhysicsSettings).getValueByIndex(physicsSettingIndex).getValueByString(Vertices).getValueByIndex(vertexIndex).getValueByString(Position).getValueByString(Y).toFloat();
    return ret;
  }
  // physics3.jsonデータ
};
var Live2DCubismFramework26;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismPhysicsJson = CubismPhysicsJson;
})(Live2DCubismFramework26 || (Live2DCubismFramework26 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/physics/cubismphysics.ts
var PhysicsTypeTagX = "X";
var PhysicsTypeTagY = "Y";
var PhysicsTypeTagAngle = "Angle";
var AirResistance = 5;
var MaximumWeight = 100;
var MovementThreshold = 1e-3;
var MaxDeltaTime = 5;
var CubismPhysics = class _CubismPhysics {
  /**
   * インスタンスの作成
   * @param buffer    physics3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(buffer2, size) {
    const ret = new _CubismPhysics();
    ret.parse(buffer2, size);
    ret._physicsRig.gravity.y = 0;
    return ret;
  }
  /**
   * インスタンスを破棄する
   * @param physics 破棄するインスタンス
   */
  static delete(physics) {
    if (physics != null) {
      physics.release();
      physics = null;
    }
  }
  /**
   * physics3.jsonをパースする。
   * @param physicsJson physics3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  parse(physicsJson, size) {
    this._physicsRig = new CubismPhysicsRig();
    let json = new CubismPhysicsJson(physicsJson, size);
    this._physicsRig.gravity = json.getGravity();
    this._physicsRig.wind = json.getWind();
    this._physicsRig.subRigCount = json.getSubRigCount();
    this._physicsRig.fps = json.getFps();
    updateSize(
      this._physicsRig.settings,
      this._physicsRig.subRigCount,
      CubismPhysicsSubRig,
      true
    );
    updateSize(
      this._physicsRig.inputs,
      json.getTotalInputCount(),
      CubismPhysicsInput,
      true
    );
    updateSize(
      this._physicsRig.outputs,
      json.getTotalOutputCount(),
      CubismPhysicsOutput,
      true
    );
    updateSize(
      this._physicsRig.particles,
      json.getVertexCount(),
      CubismPhysicsParticle,
      true
    );
    this._currentRigOutputs.length = 0;
    this._previousRigOutputs.length = 0;
    let inputIndex = 0, outputIndex = 0, particleIndex = 0;
    let dstIndexCurrentRigOutputs = this._currentRigOutputs.length;
    let dstIndexPreviousRigOutputs = this._previousRigOutputs.length;
    this._currentRigOutputs.length += this._physicsRig.settings.length;
    this._previousRigOutputs.length += this._physicsRig.settings.length;
    for (let i = 0; i < this._physicsRig.settings.length; ++i) {
      this._physicsRig.settings[i].normalizationPosition.minimum = json.getNormalizationPositionMinimumValue(i);
      this._physicsRig.settings[i].normalizationPosition.maximum = json.getNormalizationPositionMaximumValue(i);
      this._physicsRig.settings[i].normalizationPosition.defalut = json.getNormalizationPositionDefaultValue(i);
      this._physicsRig.settings[i].normalizationAngle.minimum = json.getNormalizationAngleMinimumValue(i);
      this._physicsRig.settings[i].normalizationAngle.maximum = json.getNormalizationAngleMaximumValue(i);
      this._physicsRig.settings[i].normalizationAngle.defalut = json.getNormalizationAngleDefaultValue(i);
      this._physicsRig.settings[i].inputCount = json.getInputCount(i);
      this._physicsRig.settings[i].baseInputIndex = inputIndex;
      for (let j = 0; j < this._physicsRig.settings[i].inputCount; ++j) {
        this._physicsRig.inputs[inputIndex + j].sourceParameterIndex = -1;
        this._physicsRig.inputs[inputIndex + j].weight = json.getInputWeight(
          i,
          j
        );
        this._physicsRig.inputs[inputIndex + j].reflect = json.getInputReflect(
          i,
          j
        );
        if (json.getInputType(i, j) == PhysicsTypeTagX) {
          this._physicsRig.inputs[inputIndex + j].type = 0 /* CubismPhysicsSource_X */;
          this._physicsRig.inputs[inputIndex + j].getNormalizedParameterValue = getInputTranslationXFromNormalizedParameterValue;
        } else if (json.getInputType(i, j) == PhysicsTypeTagY) {
          this._physicsRig.inputs[inputIndex + j].type = 1 /* CubismPhysicsSource_Y */;
          this._physicsRig.inputs[inputIndex + j].getNormalizedParameterValue = getInputTranslationYFromNormalizedParamterValue;
        } else if (json.getInputType(i, j) == PhysicsTypeTagAngle) {
          this._physicsRig.inputs[inputIndex + j].type = 2 /* CubismPhysicsSource_Angle */;
          this._physicsRig.inputs[inputIndex + j].getNormalizedParameterValue = getInputAngleFromNormalizedParameterValue;
        }
        this._physicsRig.inputs[inputIndex + j].source.targetType = 0 /* CubismPhysicsTargetType_Parameter */;
        this._physicsRig.inputs[inputIndex + j].source.id = json.getInputSourceId(i, j);
      }
      inputIndex += this._physicsRig.settings[i].inputCount;
      this._physicsRig.settings[i].outputCount = json.getOutputCount(i);
      this._physicsRig.settings[i].baseOutputIndex = outputIndex;
      const currentRigOutput = new PhysicsOutput();
      updateSize(
        currentRigOutput.outputs,
        this._physicsRig.settings[i].outputCount,
        null,
        true
      );
      const previousRigOutput = new PhysicsOutput();
      updateSize(
        previousRigOutput.outputs,
        this._physicsRig.settings[i].outputCount,
        null,
        true
      );
      for (let j = 0; j < this._physicsRig.settings[i].outputCount; ++j) {
        currentRigOutput.outputs[j] = 0;
        previousRigOutput.outputs[j] = 0;
        this._physicsRig.outputs[outputIndex + j].destinationParameterIndex = -1;
        this._physicsRig.outputs[outputIndex + j].vertexIndex = json.getOutputVertexIndex(i, j);
        this._physicsRig.outputs[outputIndex + j].angleScale = json.getOutputAngleScale(i, j);
        this._physicsRig.outputs[outputIndex + j].weight = json.getOutputWeight(
          i,
          j
        );
        this._physicsRig.outputs[outputIndex + j].destination.targetType = 0 /* CubismPhysicsTargetType_Parameter */;
        this._physicsRig.outputs[outputIndex + j].destination.id = json.getOutputDestinationId(i, j);
        if (json.getOutputType(i, j) == PhysicsTypeTagX) {
          this._physicsRig.outputs[outputIndex + j].type = 0 /* CubismPhysicsSource_X */;
          this._physicsRig.outputs[outputIndex + j].getValue = getOutputTranslationX;
          this._physicsRig.outputs[outputIndex + j].getScale = getOutputScaleTranslationX;
        } else if (json.getOutputType(i, j) == PhysicsTypeTagY) {
          this._physicsRig.outputs[outputIndex + j].type = 1 /* CubismPhysicsSource_Y */;
          this._physicsRig.outputs[outputIndex + j].getValue = getOutputTranslationY;
          this._physicsRig.outputs[outputIndex + j].getScale = getOutputScaleTranslationY;
        } else if (json.getOutputType(i, j) == PhysicsTypeTagAngle) {
          this._physicsRig.outputs[outputIndex + j].type = 2 /* CubismPhysicsSource_Angle */;
          this._physicsRig.outputs[outputIndex + j].getValue = getOutputAngle;
          this._physicsRig.outputs[outputIndex + j].getScale = getOutputScaleAngle;
        }
        this._physicsRig.outputs[outputIndex + j].reflect = json.getOutputReflect(i, j);
      }
      this._currentRigOutputs[dstIndexCurrentRigOutputs++] = currentRigOutput;
      this._previousRigOutputs[dstIndexPreviousRigOutputs++] = previousRigOutput;
      outputIndex += this._physicsRig.settings[i].outputCount;
      this._physicsRig.settings[i].particleCount = json.getParticleCount(i);
      this._physicsRig.settings[i].baseParticleIndex = particleIndex;
      for (let j = 0; j < this._physicsRig.settings[i].particleCount; ++j) {
        this._physicsRig.particles[particleIndex + j].mobility = json.getParticleMobility(i, j);
        this._physicsRig.particles[particleIndex + j].delay = json.getParticleDelay(i, j);
        this._physicsRig.particles[particleIndex + j].acceleration = json.getParticleAcceleration(i, j);
        this._physicsRig.particles[particleIndex + j].radius = json.getParticleRadius(i, j);
        this._physicsRig.particles[particleIndex + j].position = json.getParticlePosition(i, j);
      }
      particleIndex += this._physicsRig.settings[i].particleCount;
    }
    this.initialize();
    json.release();
    json = void 0;
    json = null;
  }
  /**
   * 現在のパラメータ値で物理演算が安定化する状態を演算する。
   * @param model 物理演算の結果を適用するモデル
   */
  stabilization(model) {
    let totalAngle;
    let weight;
    let radAngle;
    let outputValue;
    const totalTranslation = new CubismVector2();
    let currentSetting;
    let currentInputs;
    let currentOutputs;
    let currentParticles;
    const parameterValues = model.getModel().parameters.values;
    const parameterMaximumValues = model.getModel().parameters.maximumValues;
    const parameterMinimumValues = model.getModel().parameters.minimumValues;
    const parameterDefaultValues = model.getModel().parameters.defaultValues;
    if ((this._parameterCaches?.length ?? 0) < model.getParameterCount()) {
      this._parameterCaches = new Float32Array(model.getParameterCount());
    }
    if ((this._parameterInputCaches?.length ?? 0) < model.getParameterCount()) {
      this._parameterInputCaches = new Float32Array(model.getParameterCount());
    }
    for (let j = 0; j < model.getParameterCount(); ++j) {
      this._parameterCaches[j] = parameterValues[j];
      this._parameterInputCaches[j] = parameterValues[j];
    }
    for (let settingIndex = 0; settingIndex < this._physicsRig.subRigCount; ++settingIndex) {
      totalAngle = { angle: 0 };
      totalTranslation.x = 0;
      totalTranslation.y = 0;
      currentSetting = this._physicsRig.settings[settingIndex];
      currentInputs = this._physicsRig.inputs.slice(
        currentSetting.baseInputIndex
      );
      currentOutputs = this._physicsRig.outputs.slice(
        currentSetting.baseOutputIndex
      );
      currentParticles = this._physicsRig.particles.slice(
        currentSetting.baseParticleIndex
      );
      for (let i = 0; i < currentSetting.inputCount; ++i) {
        weight = currentInputs[i].weight / MaximumWeight;
        if (currentInputs[i].sourceParameterIndex == -1) {
          currentInputs[i].sourceParameterIndex = model.getParameterIndex(
            currentInputs[i].source.id
          );
        }
        currentInputs[i].getNormalizedParameterValue(
          totalTranslation,
          totalAngle,
          parameterValues[currentInputs[i].sourceParameterIndex],
          parameterMinimumValues[currentInputs[i].sourceParameterIndex],
          parameterMaximumValues[currentInputs[i].sourceParameterIndex],
          parameterDefaultValues[currentInputs[i].sourceParameterIndex],
          currentSetting.normalizationPosition,
          currentSetting.normalizationAngle,
          currentInputs[i].reflect,
          weight
        );
        this._parameterCaches[currentInputs[i].sourceParameterIndex] = parameterValues[currentInputs[i].sourceParameterIndex];
      }
      radAngle = CubismMath.degreesToRadian(-totalAngle.angle);
      totalTranslation.x = totalTranslation.x * CubismMath.cos(radAngle) - totalTranslation.y * CubismMath.sin(radAngle);
      totalTranslation.y = totalTranslation.x * CubismMath.sin(radAngle) + totalTranslation.y * CubismMath.cos(radAngle);
      updateParticlesForStabilization(
        currentParticles,
        currentSetting.particleCount,
        totalTranslation,
        totalAngle.angle,
        this._options.wind,
        MovementThreshold * currentSetting.normalizationPosition.maximum
      );
      for (let i = 0; i < currentSetting.outputCount; ++i) {
        const particleIndex = currentOutputs[i].vertexIndex;
        if (currentOutputs[i].destinationParameterIndex == -1) {
          currentOutputs[i].destinationParameterIndex = model.getParameterIndex(
            currentOutputs[i].destination.id
          );
        }
        if (particleIndex < 1 || particleIndex >= currentSetting.particleCount) {
          continue;
        }
        let translation = new CubismVector2();
        translation = currentParticles[particleIndex].position.substract(
          currentParticles[particleIndex - 1].position
        );
        outputValue = currentOutputs[i].getValue(
          translation,
          currentParticles,
          particleIndex,
          currentOutputs[i].reflect,
          this._options.gravity
        );
        this._currentRigOutputs[settingIndex].outputs[i] = outputValue;
        this._previousRigOutputs[settingIndex].outputs[i] = outputValue;
        const destinationParameterIndex = currentOutputs[i].destinationParameterIndex;
        const outParameterCaches = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
          JSON.stringify(
            parameterValues.subarray(destinationParameterIndex)
          )
        ) : parameterValues.slice(destinationParameterIndex);
        updateOutputParameterValue(
          outParameterCaches,
          parameterMinimumValues[destinationParameterIndex],
          parameterMaximumValues[destinationParameterIndex],
          outputValue,
          currentOutputs[i]
        );
        for (let offset = destinationParameterIndex, outParamIndex = 0; offset < this._parameterCaches.length; offset++, outParamIndex++) {
          parameterValues[offset] = this._parameterCaches[offset] = outParameterCaches[outParamIndex];
        }
      }
    }
  }
  /**
   * 物理演算の評価
   *
   * Pendulum interpolation weights
   *
   * 振り子の計算結果は保存され、パラメータへの出力は保存された前回の結果で補間されます。
   * The result of the pendulum calculation is saved and
   * the output to the parameters is interpolated with the saved previous result of the pendulum calculation.
   *
   * 図で示すと[1]と[2]で補間されます。
   * The figure shows the interpolation between [1] and [2].
   *
   * 補間の重みは最新の振り子計算タイミングと次回のタイミングの間で見た現在時間で決定する。
   * The weight of the interpolation are determined by the current time seen between
   * the latest pendulum calculation timing and the next timing.
   *
   * 図で示すと[2]と[4]の間でみた(3)の位置の重みになる。
   * Figure shows the weight of position (3) as seen between [2] and [4].
   *
   * 解釈として振り子計算のタイミングと重み計算のタイミングがズレる。
   * As an interpretation, the pendulum calculation and weights are misaligned.
   *
   * physics3.jsonにFPS情報が存在しない場合は常に前の振り子状態で設定される。
   * If there is no FPS information in physics3.json, it is always set in the previous pendulum state.
   *
   * この仕様は補間範囲を逸脱したことが原因の震えたような見た目を回避を目的にしている。
   * The purpose of this specification is to avoid the quivering appearance caused by deviations from the interpolation range.
   *
   * ------------ time -------------->
   *
   *                 |+++++|------| <- weight
   * ==[1]====#=====[2]---(3)----(4)
   *          ^ output contents
   *
   * 1:_previousRigOutputs
   * 2:_currentRigOutputs
   * 3:_currentRemainTime (now rendering)
   * 4:next particles timing
   * @param model 物理演算の結果を適用するモデル
   * @param deltaTimeSeconds デルタ時間[秒]
   */
  evaluate(model, deltaTimeSeconds) {
    let totalAngle;
    let weight;
    let radAngle;
    let outputValue;
    const totalTranslation = new CubismVector2();
    let currentSetting;
    let currentInputs;
    let currentOutputs;
    let currentParticles;
    if (0 >= deltaTimeSeconds) {
      return;
    }
    const parameterValues = model.getModel().parameters.values;
    const parameterMaximumValues = model.getModel().parameters.maximumValues;
    const parameterMinimumValues = model.getModel().parameters.minimumValues;
    const parameterDefaultValues = model.getModel().parameters.defaultValues;
    let physicsDeltaTime;
    this._currentRemainTime += deltaTimeSeconds;
    if (this._currentRemainTime > MaxDeltaTime) {
      this._currentRemainTime = 0;
    }
    if ((this._parameterCaches?.length ?? 0) < model.getParameterCount()) {
      this._parameterCaches = new Float32Array(model.getParameterCount());
    }
    if ((this._parameterInputCaches?.length ?? 0) < model.getParameterCount()) {
      this._parameterInputCaches = new Float32Array(model.getParameterCount());
      for (let j = 0; j < model.getParameterCount(); ++j) {
        this._parameterInputCaches[j] = parameterValues[j];
      }
    }
    if (this._physicsRig.fps > 0) {
      physicsDeltaTime = 1 / this._physicsRig.fps;
    } else {
      physicsDeltaTime = deltaTimeSeconds;
    }
    while (this._currentRemainTime >= physicsDeltaTime) {
      for (let settingIndex = 0; settingIndex < this._physicsRig.subRigCount; ++settingIndex) {
        currentSetting = this._physicsRig.settings[settingIndex];
        currentOutputs = this._physicsRig.outputs.slice(
          currentSetting.baseOutputIndex
        );
        for (let i = 0; i < currentSetting.outputCount; ++i) {
          this._previousRigOutputs[settingIndex].outputs[i] = this._currentRigOutputs[settingIndex].outputs[i];
        }
      }
      const inputWeight = physicsDeltaTime / this._currentRemainTime;
      for (let j = 0; j < model.getParameterCount(); ++j) {
        this._parameterCaches[j] = this._parameterInputCaches[j] * (1 - inputWeight) + parameterValues[j] * inputWeight;
        this._parameterInputCaches[j] = this._parameterCaches[j];
      }
      for (let settingIndex = 0; settingIndex < this._physicsRig.subRigCount; ++settingIndex) {
        totalAngle = { angle: 0 };
        totalTranslation.x = 0;
        totalTranslation.y = 0;
        currentSetting = this._physicsRig.settings[settingIndex];
        currentInputs = this._physicsRig.inputs.slice(
          currentSetting.baseInputIndex
        );
        currentOutputs = this._physicsRig.outputs.slice(
          currentSetting.baseOutputIndex
        );
        currentParticles = this._physicsRig.particles.slice(
          currentSetting.baseParticleIndex
        );
        for (let i = 0; i < currentSetting.inputCount; ++i) {
          weight = currentInputs[i].weight / MaximumWeight;
          if (currentInputs[i].sourceParameterIndex == -1) {
            currentInputs[i].sourceParameterIndex = model.getParameterIndex(
              currentInputs[i].source.id
            );
          }
          currentInputs[i].getNormalizedParameterValue(
            totalTranslation,
            totalAngle,
            this._parameterCaches[currentInputs[i].sourceParameterIndex],
            parameterMinimumValues[currentInputs[i].sourceParameterIndex],
            parameterMaximumValues[currentInputs[i].sourceParameterIndex],
            parameterDefaultValues[currentInputs[i].sourceParameterIndex],
            currentSetting.normalizationPosition,
            currentSetting.normalizationAngle,
            currentInputs[i].reflect,
            weight
          );
        }
        radAngle = CubismMath.degreesToRadian(-totalAngle.angle);
        totalTranslation.x = totalTranslation.x * CubismMath.cos(radAngle) - totalTranslation.y * CubismMath.sin(radAngle);
        totalTranslation.y = totalTranslation.x * CubismMath.sin(radAngle) + totalTranslation.y * CubismMath.cos(radAngle);
        updateParticles(
          currentParticles,
          currentSetting.particleCount,
          totalTranslation,
          totalAngle.angle,
          this._options.wind,
          MovementThreshold * currentSetting.normalizationPosition.maximum,
          physicsDeltaTime,
          AirResistance
        );
        for (let i = 0; i < currentSetting.outputCount; ++i) {
          const particleIndex = currentOutputs[i].vertexIndex;
          if (currentOutputs[i].destinationParameterIndex == -1) {
            currentOutputs[i].destinationParameterIndex = model.getParameterIndex(currentOutputs[i].destination.id);
          }
          if (particleIndex < 1 || particleIndex >= currentSetting.particleCount) {
            continue;
          }
          const translation = new CubismVector2();
          translation.x = currentParticles[particleIndex].position.x - currentParticles[particleIndex - 1].position.x;
          translation.y = currentParticles[particleIndex].position.y - currentParticles[particleIndex - 1].position.y;
          outputValue = currentOutputs[i].getValue(
            translation,
            currentParticles,
            particleIndex,
            currentOutputs[i].reflect,
            this._options.gravity
          );
          this._currentRigOutputs[settingIndex].outputs[i] = outputValue;
          const destinationParameterIndex = currentOutputs[i].destinationParameterIndex;
          const outParameterCaches = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
            JSON.stringify(
              this._parameterCaches.subarray(destinationParameterIndex)
            )
          ) : this._parameterCaches.slice(destinationParameterIndex);
          updateOutputParameterValue(
            outParameterCaches,
            parameterMinimumValues[destinationParameterIndex],
            parameterMaximumValues[destinationParameterIndex],
            outputValue,
            currentOutputs[i]
          );
          for (let offset = destinationParameterIndex, outParamIndex = 0; offset < this._parameterCaches.length; offset++, outParamIndex++) {
            this._parameterCaches[offset] = outParameterCaches[outParamIndex];
          }
        }
      }
      this._currentRemainTime -= physicsDeltaTime;
    }
    const alpha = this._currentRemainTime / physicsDeltaTime;
    this.interpolate(model, alpha);
  }
  /**
   * 物理演算結果の適用
   * 振り子演算の最新の結果と一つ前の結果から指定した重みで適用する。
   * @param model 物理演算の結果を適用するモデル
   * @param weight 最新結果の重み
   */
  interpolate(model, weight) {
    let currentOutputs;
    let currentSetting;
    const parameterValues = model.getModel().parameters.values;
    const parameterMaximumValues = model.getModel().parameters.maximumValues;
    const parameterMinimumValues = model.getModel().parameters.minimumValues;
    for (let settingIndex = 0; settingIndex < this._physicsRig.subRigCount; ++settingIndex) {
      currentSetting = this._physicsRig.settings[settingIndex];
      currentOutputs = this._physicsRig.outputs.slice(
        currentSetting.baseOutputIndex
      );
      for (let i = 0; i < currentSetting.outputCount; ++i) {
        if (currentOutputs[i].destinationParameterIndex == -1) {
          continue;
        }
        const destinationParameterIndex = currentOutputs[i].destinationParameterIndex;
        const outParameterValues = !Float32Array.prototype.slice && "subarray" in Float32Array.prototype ? JSON.parse(
          JSON.stringify(
            parameterValues.subarray(destinationParameterIndex)
          )
        ) : parameterValues.slice(destinationParameterIndex);
        updateOutputParameterValue(
          outParameterValues,
          parameterMinimumValues[destinationParameterIndex],
          parameterMaximumValues[destinationParameterIndex],
          this._previousRigOutputs[settingIndex].outputs[i] * (1 - weight) + this._currentRigOutputs[settingIndex].outputs[i] * weight,
          currentOutputs[i]
        );
        for (let offset = destinationParameterIndex, outParamIndex = 0; offset < parameterValues.length; offset++, outParamIndex++) {
          parameterValues[offset] = outParameterValues[outParamIndex];
        }
      }
    }
  }
  /**
   * オプションの設定
   * @param options オプション
   */
  setOptions(options) {
    this._options = options;
  }
  /**
   * オプションの取得
   * @return オプション
   */
  getOption() {
    return this._options;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._physicsRig = null;
    this._options = new Options();
    this._options.gravity.y = -1;
    this._options.gravity.x = 0;
    this._options.wind.x = 0;
    this._options.wind.y = 0;
    this._currentRigOutputs = new Array();
    this._previousRigOutputs = new Array();
    this._currentRemainTime = 0;
    this._parameterCaches = null;
    this._parameterInputCaches = null;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._physicsRig = void 0;
    this._physicsRig = null;
  }
  /**
   * 初期化する
   */
  initialize() {
    let strand;
    let currentSetting;
    let radius;
    for (let settingIndex = 0; settingIndex < this._physicsRig.subRigCount; ++settingIndex) {
      currentSetting = this._physicsRig.settings[settingIndex];
      strand = this._physicsRig.particles.slice(
        currentSetting.baseParticleIndex
      );
      strand[0].initialPosition = new CubismVector2(0, 0);
      strand[0].lastPosition = new CubismVector2(
        strand[0].initialPosition.x,
        strand[0].initialPosition.y
      );
      strand[0].lastGravity = new CubismVector2(0, -1);
      strand[0].lastGravity.y *= -1;
      strand[0].velocity = new CubismVector2(0, 0);
      strand[0].force = new CubismVector2(0, 0);
      for (let i = 1; i < currentSetting.particleCount; ++i) {
        radius = new CubismVector2(0, 0);
        radius.y = strand[i].radius;
        strand[i].initialPosition = new CubismVector2(
          strand[i - 1].initialPosition.x + radius.x,
          strand[i - 1].initialPosition.y + radius.y
        );
        strand[i].position = new CubismVector2(
          strand[i].initialPosition.x,
          strand[i].initialPosition.y
        );
        strand[i].lastPosition = new CubismVector2(
          strand[i].initialPosition.x,
          strand[i].initialPosition.y
        );
        strand[i].lastGravity = new CubismVector2(0, -1);
        strand[i].lastGravity.y *= -1;
        strand[i].velocity = new CubismVector2(0, 0);
        strand[i].force = new CubismVector2(0, 0);
      }
    }
  }
  ///< UpdateParticlesが動くときの入力をキャッシュ
};
var Options = class {
  constructor() {
    this.gravity = new CubismVector2(0, 0);
    this.wind = new CubismVector2(0, 0);
  }
  // 風の方向
};
var PhysicsOutput = class {
  constructor() {
    this.outputs = new Array(0);
  }
  // 物理演算出力結果
};
function sign(value) {
  let ret = 0;
  if (value > 0) {
    ret = 1;
  } else if (value < 0) {
    ret = -1;
  }
  return ret;
}
function getInputTranslationXFromNormalizedParameterValue(targetTranslation, targetAngle, value, parameterMinimumValue, parameterMaximumValue, parameterDefaultValue, normalizationPosition, normalizationAngle, isInverted, weight) {
  targetTranslation.x += normalizeParameterValue(
    value,
    parameterMinimumValue,
    parameterMaximumValue,
    parameterDefaultValue,
    normalizationPosition.minimum,
    normalizationPosition.maximum,
    normalizationPosition.defalut,
    isInverted
  ) * weight;
}
function getInputTranslationYFromNormalizedParamterValue(targetTranslation, targetAngle, value, parameterMinimumValue, parameterMaximumValue, parameterDefaultValue, normalizationPosition, normalizationAngle, isInverted, weight) {
  targetTranslation.y += normalizeParameterValue(
    value,
    parameterMinimumValue,
    parameterMaximumValue,
    parameterDefaultValue,
    normalizationPosition.minimum,
    normalizationPosition.maximum,
    normalizationPosition.defalut,
    isInverted
  ) * weight;
}
function getInputAngleFromNormalizedParameterValue(targetTranslation, targetAngle, value, parameterMinimumValue, parameterMaximumValue, parameterDefaultValue, normalizaitionPosition, normalizationAngle, isInverted, weight) {
  targetAngle.angle += normalizeParameterValue(
    value,
    parameterMinimumValue,
    parameterMaximumValue,
    parameterDefaultValue,
    normalizationAngle.minimum,
    normalizationAngle.maximum,
    normalizationAngle.defalut,
    isInverted
  ) * weight;
}
function getOutputTranslationX(translation, particles, particleIndex, isInverted, parentGravity) {
  let outputValue = translation.x;
  if (isInverted) {
    outputValue *= -1;
  }
  return outputValue;
}
function getOutputTranslationY(translation, particles, particleIndex, isInverted, parentGravity) {
  let outputValue = translation.y;
  if (isInverted) {
    outputValue *= -1;
  }
  return outputValue;
}
function getOutputAngle(translation, particles, particleIndex, isInverted, parentGravity) {
  let outputValue;
  if (particleIndex >= 2) {
    parentGravity = particles[particleIndex - 1].position.substract(
      particles[particleIndex - 2].position
    );
  } else {
    parentGravity = parentGravity.multiplyByScaler(-1);
  }
  outputValue = CubismMath.directionToRadian(parentGravity, translation);
  if (isInverted) {
    outputValue *= -1;
  }
  return outputValue;
}
function getRangeValue(min, max) {
  const maxValue = CubismMath.max(min, max);
  const minValue = CubismMath.min(min, max);
  return CubismMath.abs(maxValue - minValue);
}
function getDefaultValue(min, max) {
  const minValue = CubismMath.min(min, max);
  return minValue + getRangeValue(min, max) / 2;
}
function getOutputScaleTranslationX(translationScale, angleScale) {
  return JSON.parse(JSON.stringify(translationScale.x));
}
function getOutputScaleTranslationY(translationScale, angleScale) {
  return JSON.parse(JSON.stringify(translationScale.y));
}
function getOutputScaleAngle(translationScale, angleScale) {
  return JSON.parse(JSON.stringify(angleScale));
}
function updateParticles(strand, strandCount, totalTranslation, totalAngle, windDirection, thresholdValue, deltaTimeSeconds, airResistance) {
  let delay;
  let radian;
  let direction = new CubismVector2(0, 0);
  let velocity = new CubismVector2(0, 0);
  let force = new CubismVector2(0, 0);
  let newDirection = new CubismVector2(0, 0);
  strand[0].position = new CubismVector2(
    totalTranslation.x,
    totalTranslation.y
  );
  const totalRadian = CubismMath.degreesToRadian(totalAngle);
  const currentGravity = CubismMath.radianToDirection(totalRadian);
  currentGravity.normalize();
  for (let i = 1; i < strandCount; ++i) {
    strand[i].force = currentGravity.multiplyByScaler(strand[i].acceleration).add(windDirection);
    strand[i].lastPosition = new CubismVector2(
      strand[i].position.x,
      strand[i].position.y
    );
    delay = strand[i].delay * deltaTimeSeconds * 30;
    direction = strand[i].position.substract(strand[i - 1].position);
    radian = CubismMath.directionToRadian(strand[i].lastGravity, currentGravity) / airResistance;
    direction.x = CubismMath.cos(radian) * direction.x - direction.y * CubismMath.sin(radian);
    direction.y = CubismMath.sin(radian) * direction.x + direction.y * CubismMath.cos(radian);
    strand[i].position = strand[i - 1].position.add(direction);
    velocity = strand[i].velocity.multiplyByScaler(delay);
    force = strand[i].force.multiplyByScaler(delay).multiplyByScaler(delay);
    strand[i].position = strand[i].position.add(velocity).add(force);
    newDirection = strand[i].position.substract(strand[i - 1].position);
    newDirection.normalize();
    strand[i].position = strand[i - 1].position.add(
      newDirection.multiplyByScaler(strand[i].radius)
    );
    if (CubismMath.abs(strand[i].position.x) < thresholdValue) {
      strand[i].position.x = 0;
    }
    if (delay != 0) {
      strand[i].velocity = strand[i].position.substract(strand[i].lastPosition);
      strand[i].velocity = strand[i].velocity.divisionByScalar(delay);
      strand[i].velocity = strand[i].velocity.multiplyByScaler(
        strand[i].mobility
      );
    }
    strand[i].force = new CubismVector2(0, 0);
    strand[i].lastGravity = new CubismVector2(
      currentGravity.x,
      currentGravity.y
    );
  }
}
function updateParticlesForStabilization(strand, strandCount, totalTranslation, totalAngle, windDirection, thresholdValue) {
  let force = new CubismVector2(0, 0);
  strand[0].position = new CubismVector2(
    totalTranslation.x,
    totalTranslation.y
  );
  const totalRadian = CubismMath.degreesToRadian(totalAngle);
  const currentGravity = CubismMath.radianToDirection(totalRadian);
  currentGravity.normalize();
  for (let i = 1; i < strandCount; ++i) {
    strand[i].force = currentGravity.multiplyByScaler(strand[i].acceleration).add(windDirection);
    strand[i].lastPosition = new CubismVector2(
      strand[i].position.x,
      strand[i].position.y
    );
    strand[i].velocity = new CubismVector2(0, 0);
    force = strand[i].force;
    force.normalize();
    force = force.multiplyByScaler(strand[i].radius);
    strand[i].position = strand[i - 1].position.add(force);
    if (CubismMath.abs(strand[i].position.x) < thresholdValue) {
      strand[i].position.x = 0;
    }
    strand[i].force = new CubismVector2(0, 0);
    strand[i].lastGravity = new CubismVector2(
      currentGravity.x,
      currentGravity.y
    );
  }
}
function updateOutputParameterValue(parameterValue, parameterValueMinimum, parameterValueMaximum, translation, output) {
  let value;
  const outputScale = output.getScale(
    output.translationScale,
    output.angleScale
  );
  value = translation * outputScale;
  if (value < parameterValueMinimum) {
    if (value < output.valueBelowMinimum) {
      output.valueBelowMinimum = value;
    }
    value = parameterValueMinimum;
  } else if (value > parameterValueMaximum) {
    if (value > output.valueExceededMaximum) {
      output.valueExceededMaximum = value;
    }
    value = parameterValueMaximum;
  }
  const weight = output.weight / MaximumWeight;
  if (weight >= 1) {
    parameterValue[0] = value;
  } else {
    value = parameterValue[0] * (1 - weight) + value * weight;
    parameterValue[0] = value;
  }
}
function normalizeParameterValue(value, parameterMinimum, parameterMaximum, parameterDefault, normalizedMinimum, normalizedMaximum, normalizedDefault, isInverted) {
  let result = 0;
  const maxValue = CubismMath.max(parameterMaximum, parameterMinimum);
  if (maxValue < value) {
    value = maxValue;
  }
  const minValue = CubismMath.min(parameterMaximum, parameterMinimum);
  if (minValue > value) {
    value = minValue;
  }
  const minNormValue = CubismMath.min(
    normalizedMinimum,
    normalizedMaximum
  );
  const maxNormValue = CubismMath.max(
    normalizedMinimum,
    normalizedMaximum
  );
  const middleNormValue = normalizedDefault;
  const middleValue = getDefaultValue(minValue, maxValue);
  const paramValue = value - middleValue;
  switch (sign(paramValue)) {
    case 1: {
      const nLength = maxNormValue - middleNormValue;
      const pLength = maxValue - middleValue;
      if (pLength != 0) {
        result = paramValue * (nLength / pLength);
        result += middleNormValue;
      }
      break;
    }
    case -1: {
      const nLength = minNormValue - middleNormValue;
      const pLength = minValue - middleValue;
      if (pLength != 0) {
        result = paramValue * (nLength / pLength);
        result += middleNormValue;
      }
      break;
    }
    case 0: {
      result = middleNormValue;
      break;
    }
    default: {
      break;
    }
  }
  return isInverted ? result : result * -1;
}
var Live2DCubismFramework27;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismPhysics = CubismPhysics;
  Live2DCubismFramework36.Options = Options;
})(Live2DCubismFramework27 || (Live2DCubismFramework27 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismmodelmultiplyandscreencolor.ts
var ColorData = class {
  constructor(isOverridden = false, color = new CubismTextureColor()) {
    this.isOverridden = isOverridden;
    this.color = color;
  }
};
var CubismModelMultiplyAndScreenColor = class {
  /**
   * Constructor.
   *
   * @param model cubism model.
   */
  constructor(model) {
    this._model = model;
    this._isOverriddenModelMultiplyColors = false;
    this._isOverriddenModelScreenColors = false;
    this._userPartScreenColors = [];
    this._userPartMultiplyColors = [];
    this._userDrawableScreenColors = [];
    this._userDrawableMultiplyColors = [];
    this._userOffscreenScreenColors = [];
    this._userOffscreenMultiplyColors = [];
  }
  /**
   * Initialization for using multiply and screen colors.
   *
   * @param partCount number of parts.
   * @param drawableCount number of drawables.
   * @param offscreenCount number of offscreen.
   */
  initialize(partCount, drawableCount, offscreenCount) {
    const userMultiplyColor = new ColorData(
      false,
      new CubismTextureColor(1, 1, 1, 1)
    );
    const userScreenColor = new ColorData(
      false,
      new CubismTextureColor(0, 0, 0, 1)
    );
    this._userPartMultiplyColors = new Array(partCount);
    this._userPartScreenColors = new Array(partCount);
    for (let i = 0; i < partCount; i++) {
      this._userPartMultiplyColors[i] = new ColorData(
        userMultiplyColor.isOverridden,
        new CubismTextureColor(
          userMultiplyColor.color.r,
          userMultiplyColor.color.g,
          userMultiplyColor.color.b,
          userMultiplyColor.color.a
        )
      );
      this._userPartScreenColors[i] = new ColorData(
        userScreenColor.isOverridden,
        new CubismTextureColor(
          userScreenColor.color.r,
          userScreenColor.color.g,
          userScreenColor.color.b,
          userScreenColor.color.a
        )
      );
    }
    this._userDrawableMultiplyColors = new Array(drawableCount);
    this._userDrawableScreenColors = new Array(drawableCount);
    for (let i = 0; i < drawableCount; i++) {
      this._userDrawableMultiplyColors[i] = new ColorData(
        userMultiplyColor.isOverridden,
        new CubismTextureColor(
          userMultiplyColor.color.r,
          userMultiplyColor.color.g,
          userMultiplyColor.color.b,
          userMultiplyColor.color.a
        )
      );
      this._userDrawableScreenColors[i] = new ColorData(
        userScreenColor.isOverridden,
        new CubismTextureColor(
          userScreenColor.color.r,
          userScreenColor.color.g,
          userScreenColor.color.b,
          userScreenColor.color.a
        )
      );
    }
    this._userOffscreenMultiplyColors = new Array(offscreenCount);
    this._userOffscreenScreenColors = new Array(offscreenCount);
    for (let i = 0; i < offscreenCount; i++) {
      this._userOffscreenMultiplyColors[i] = new ColorData(
        userMultiplyColor.isOverridden,
        new CubismTextureColor(
          userMultiplyColor.color.r,
          userMultiplyColor.color.g,
          userMultiplyColor.color.b,
          userMultiplyColor.color.a
        )
      );
      this._userOffscreenScreenColors[i] = new ColorData(
        userScreenColor.isOverridden,
        new CubismTextureColor(
          userScreenColor.color.r,
          userScreenColor.color.g,
          userScreenColor.color.b,
          userScreenColor.color.a
        )
      );
    }
  }
  /**
   * Outputs a warning message for index out of range errors.
   *
   * @param functionName Name of the calling function
   * @param index The invalid index value
   * @param maxIndex The maximum valid index (length - 1)
   */
  warnIndexOutOfRange(functionName, index, maxIndex) {
    CubismLogWarning(
      `${functionName}: index is out of range. index=${index}, valid range=[0, ${maxIndex}].`
    );
  }
  /**
   * Validates if the given part index is within valid range.
   *
   * @param index Part index to validate
   * @param functionName Name of the calling function for error reporting
   * @return true if the index is valid; otherwise false
   */
  isValidPartIndex(index, functionName) {
    if (index < 0 || index >= this._model.getPartCount()) {
      this.warnIndexOutOfRange(
        functionName,
        index,
        this._model.getPartCount() - 1
      );
      return false;
    }
    return true;
  }
  /**
   * Validates if the given drawable index is within valid range.
   *
   * @param index Drawable index to validate
   * @param functionName Name of the calling function for error reporting
   * @return true if the index is valid; otherwise false
   */
  isValidDrawableIndex(index, functionName) {
    if (index < 0 || index >= this._model.getDrawableCount()) {
      this.warnIndexOutOfRange(
        functionName,
        index,
        this._model.getDrawableCount() - 1
      );
      return false;
    }
    return true;
  }
  /**
   * Validates if the given offscreen index is within valid range.
   *
   * @param index Offscreen index to validate
   * @param functionName Name of the calling function for error reporting
   * @return true if the index is valid; otherwise false
   */
  isValidOffscreenIndex(index, functionName) {
    if (index < 0 || index >= this._model.getOffscreenCount()) {
      this.warnIndexOutOfRange(
        functionName,
        index,
        this._model.getOffscreenCount() - 1
      );
      return false;
    }
    return true;
  }
  /**
   * Sets the flag indicating whether the color set at runtime is used as the multiply color for the entire model during rendering.
   *
   * @param value true if the color set at runtime is to be used; otherwise false.
   */
  setMultiplyColorEnabled(value) {
    this._isOverriddenModelMultiplyColors = value;
  }
  /**
   * Returns the flag indicating whether the color set at runtime is used as the multiply color for the entire model during rendering.
   *
   * @return true if the color set at runtime is used; otherwise false.
   */
  getMultiplyColorEnabled() {
    return this._isOverriddenModelMultiplyColors;
  }
  /**
   * Sets the flag indicating whether the color set at runtime is used as the screen color for the entire model during rendering.
   *
   * @param value true if the color set at runtime is to be used; otherwise false.
   */
  setScreenColorEnabled(value) {
    this._isOverriddenModelScreenColors = value;
  }
  /**
   * Returns the flag indicating whether the color set at runtime is used as the screen color for the entire model during rendering.
   *
   * @return true if the color set at runtime is used; otherwise false.
   */
  getScreenColorEnabled() {
    return this._isOverriddenModelScreenColors;
  }
  /**
   * Sets whether the part multiply color is overridden by the SDK.
   * Use true to use the color information from the SDK, or false to use the color information from the model.
   *
   * @param partIndex Part index
   * @param value true enable override, false to disable
   */
  setPartMultiplyColorEnabled(partIndex, value) {
    if (!this.isValidPartIndex(partIndex, "setPartMultiplyColorEnabled")) {
      return;
    }
    this.setPartColorEnabled(
      partIndex,
      value,
      this._userPartMultiplyColors,
      this._userDrawableMultiplyColors,
      this._userOffscreenMultiplyColors
    );
  }
  /**
   * Checks whether the part multiply color is overridden by the SDK.
   *
   * @param partIndex Part index
   *
   * @return true if the color information from the SDK is used; otherwise false.
   */
  getPartMultiplyColorEnabled(partIndex) {
    if (!this.isValidPartIndex(partIndex, "getPartMultiplyColorEnabled")) {
      return false;
    }
    return this._userPartMultiplyColors[partIndex].isOverridden;
  }
  /**
   * Sets whether the part screen color is overridden by the SDK.
   * Use true to use the color information from the SDK, or false to use the color information from the model.
   *
   * @param partIndex Part index
   * @param value true enable override, false to disable
   */
  setPartScreenColorEnabled(partIndex, value) {
    if (!this.isValidPartIndex(partIndex, "setPartScreenColorEnabled")) {
      return;
    }
    this.setPartColorEnabled(
      partIndex,
      value,
      this._userPartScreenColors,
      this._userDrawableScreenColors,
      this._userOffscreenScreenColors
    );
  }
  /**
   * Checks whether the part screen color is overridden by the SDK.
   *
   * @param partIndex Part index
   *
   * @return true if the color information from the SDK is used; otherwise false.
   */
  getPartScreenColorEnabled(partIndex) {
    if (!this.isValidPartIndex(partIndex, "getPartScreenColorEnabled")) {
      return false;
    }
    return this._userPartScreenColors[partIndex].isOverridden;
  }
  /**
   * Sets the multiply color of the part.
   *
   * @param partIndex Part index
   * @param color Multiply color to be set (CubismTextureColor)
   */
  setPartMultiplyColorByTextureColor(partIndex, color) {
    if (!this.isValidPartIndex(partIndex, "setPartMultiplyColorByTextureColor")) {
      return;
    }
    this.setPartMultiplyColorByRGBA(
      partIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the multiply color of the part.
   *
   * @param partIndex Part index
   * @param r Red value of the multiply color to be set
   * @param g Green value of the multiply color to be set
   * @param b Blue value of the multiply color to be set
   * @param a Alpha value of the multiply color to be set
   */
  setPartMultiplyColorByRGBA(partIndex, r, g, b, a = 1) {
    if (!this.isValidPartIndex(partIndex, "setPartMultiplyColorByRGBA")) {
      return;
    }
    this.setPartColor(
      partIndex,
      r,
      g,
      b,
      a,
      this._userPartMultiplyColors,
      this._userDrawableMultiplyColors,
      this._userOffscreenMultiplyColors
    );
  }
  /**
   * Returns the multiply color of the part.
   *
   * @param partIndex Part index
   *
   * @return Multiply color (CubismTextureColor)
   */
  getPartMultiplyColor(partIndex) {
    if (!this.isValidPartIndex(partIndex, "getPartMultiplyColor")) {
      return new CubismTextureColor(1, 1, 1, 1);
    }
    return this._userPartMultiplyColors[partIndex].color;
  }
  /**
   * Sets the screen color of the part.
   *
   * @param partIndex Part index
   * @param color Screen color to be set (CubismTextureColor)
   */
  setPartScreenColorByTextureColor(partIndex, color) {
    if (!this.isValidPartIndex(partIndex, "setPartScreenColorByTextureColor")) {
      return;
    }
    this.setPartScreenColorByRGBA(
      partIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the screen color of the part.
   *
   * @param partIndex Part index
   * @param r Red value of the screen color to be set
   * @param g Green value of the screen color to be set
   * @param b Blue value of the screen color to be set
   * @param a Alpha value of the screen color to be set
   */
  setPartScreenColorByRGBA(partIndex, r, g, b, a = 1) {
    if (!this.isValidPartIndex(partIndex, "setPartScreenColorByRGBA")) {
      return;
    }
    this.setPartColor(
      partIndex,
      r,
      g,
      b,
      a,
      this._userPartScreenColors,
      this._userDrawableScreenColors,
      this._userOffscreenScreenColors
    );
  }
  /**
   * Returns the screen color of the part.
   *
   * @param partIndex Part index
   *
   * @return Screen color (CubismTextureColor)
   */
  getPartScreenColor(partIndex) {
    if (!this.isValidPartIndex(partIndex, "getPartScreenColor")) {
      return new CubismTextureColor(0, 0, 0, 1);
    }
    return this._userPartScreenColors[partIndex].color;
  }
  /**
   * Sets the flag indicating whether the color set at runtime is used as the multiply color for the drawable during rendering.
   *
   * @param drawableIndex Drawable index
   * @param value true if the color set at runtime is to be used; otherwise false.
   */
  setDrawableMultiplyColorEnabled(drawableIndex, value) {
    if (!this.isValidDrawableIndex(
      drawableIndex,
      "setDrawableMultiplyColorEnabled"
    )) {
      return;
    }
    this._userDrawableMultiplyColors[drawableIndex].isOverridden = value;
  }
  /**
   * Returns the flag indicating whether the color set at runtime is used as the multiply color for the drawable during rendering.
   *
   * @param drawableIndex Drawable index
   *
   * @return true if the color set at runtime is used; otherwise false.
   */
  getDrawableMultiplyColorEnabled(drawableIndex) {
    if (!this.isValidDrawableIndex(
      drawableIndex,
      "getDrawableMultiplyColorEnabled"
    )) {
      return false;
    }
    return this._userDrawableMultiplyColors[drawableIndex].isOverridden;
  }
  /**
   * Sets the flag indicating whether the color set at runtime is used as the screen color for the drawable during rendering.
   *
   * @param drawableIndex Drawable index
   * @param value true if the color set at runtime is to be used; otherwise false.
   */
  setDrawableScreenColorEnabled(drawableIndex, value) {
    if (!this.isValidDrawableIndex(drawableIndex, "setDrawableScreenColorEnabled")) {
      return;
    }
    this._userDrawableScreenColors[drawableIndex].isOverridden = value;
  }
  /**
   * Returns the flag indicating whether the color set at runtime is used as the screen color for the drawable during rendering.
   *
   * @param drawableIndex Drawable index
   *
   * @return true if the color set at runtime is used; otherwise false.
   */
  getDrawableScreenColorEnabled(drawableIndex) {
    if (!this.isValidDrawableIndex(drawableIndex, "getDrawableScreenColorEnabled")) {
      return false;
    }
    return this._userDrawableScreenColors[drawableIndex].isOverridden;
  }
  /**
   * Sets the multiply color of the drawable.
   *
   * @param drawableIndex Drawable index
   * @param color Multiply color to be set (CubismTextureColor)
   */
  setDrawableMultiplyColorByTextureColor(drawableIndex, color) {
    if (!this.isValidDrawableIndex(
      drawableIndex,
      "setDrawableMultiplyColorByTextureColor"
    )) {
      return;
    }
    this.setDrawableMultiplyColorByRGBA(
      drawableIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the multiply color of the drawable.
   *
   * @param drawableIndex Drawable index
   * @param r Red value of the multiply color to be set
   * @param g Green value of the multiply color to be set
   * @param b Blue value of the multiply color to be set
   * @param a Alpha value of the multiply color to be set
   */
  setDrawableMultiplyColorByRGBA(drawableIndex, r, g, b, a = 1) {
    if (!this.isValidDrawableIndex(
      drawableIndex,
      "setDrawableMultiplyColorByRGBA"
    )) {
      return;
    }
    this._userDrawableMultiplyColors[drawableIndex].color.r = r;
    this._userDrawableMultiplyColors[drawableIndex].color.g = g;
    this._userDrawableMultiplyColors[drawableIndex].color.b = b;
    this._userDrawableMultiplyColors[drawableIndex].color.a = a;
  }
  /**
   * Returns the multiply color from the list of drawables.
   *
   * @param drawableIndex Drawable index
   *
   * @return Multiply color (CubismTextureColor)
   */
  getDrawableMultiplyColor(drawableIndex) {
    if (!this.isValidDrawableIndex(drawableIndex, "getDrawableMultiplyColor")) {
      return new CubismTextureColor(1, 1, 1, 1);
    }
    if (this.getMultiplyColorEnabled() || this.getDrawableMultiplyColorEnabled(drawableIndex)) {
      return this._userDrawableMultiplyColors[drawableIndex].color;
    }
    return this._model.getDrawableMultiplyColor(drawableIndex);
  }
  /**
   * Sets the screen color of the drawable.
   *
   * @param drawableIndex Drawable index
   * @param color Screen color to be set (CubismTextureColor)
   */
  setDrawableScreenColorByTextureColor(drawableIndex, color) {
    if (!this.isValidDrawableIndex(
      drawableIndex,
      "setDrawableScreenColorByTextureColor"
    )) {
      return;
    }
    this.setDrawableScreenColorByRGBA(
      drawableIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the screen color of the drawable.
   *
   * @param drawableIndex Drawable index
   * @param r Red value of the screen color to be set
   * @param g Green value of the screen color to be set
   * @param b Blue value of the screen color to be set
   * @param a Alpha value of the screen color to be set
   */
  setDrawableScreenColorByRGBA(drawableIndex, r, g, b, a = 1) {
    if (!this.isValidDrawableIndex(drawableIndex, "setDrawableScreenColorByRGBA")) {
      return;
    }
    this._userDrawableScreenColors[drawableIndex].color.r = r;
    this._userDrawableScreenColors[drawableIndex].color.g = g;
    this._userDrawableScreenColors[drawableIndex].color.b = b;
    this._userDrawableScreenColors[drawableIndex].color.a = a;
  }
  /**
   * Returns the screen color from the list of drawables.
   *
   * @param drawableIndex Drawable index
   *
   * @return Screen color (CubismTextureColor)
   */
  getDrawableScreenColor(drawableIndex) {
    if (!this.isValidDrawableIndex(drawableIndex, "getDrawableScreenColor")) {
      return new CubismTextureColor(0, 0, 0, 1);
    }
    if (this.getScreenColorEnabled() || this.getDrawableScreenColorEnabled(drawableIndex)) {
      return this._userDrawableScreenColors[drawableIndex].color;
    }
    return this._model.getDrawableScreenColor(drawableIndex);
  }
  /**
   * Sets whether the offscreen multiply color is overridden by the SDK.
   * Use true to use the color information from the SDK, or false to use the color information from the model.
   *
   * @param offscreenIndex Offscreen index
   * @param value true enable override, false to disable
   */
  setOffscreenMultiplyColorEnabled(offscreenIndex, value) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenMultiplyColorEnabled"
    )) {
      return;
    }
    this._userOffscreenMultiplyColors[offscreenIndex].isOverridden = value;
  }
  /**
   * Checks whether the offscreen multiply color is overridden by the SDK.
   *
   * @param offscreenIndex Offscreen index
   *
   * @return true if the color information from the SDK is used; otherwise false.
   */
  getOffscreenMultiplyColorEnabled(offscreenIndex) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "getOffscreenMultiplyColorEnabled"
    )) {
      return false;
    }
    return this._userOffscreenMultiplyColors[offscreenIndex].isOverridden;
  }
  /**
   * Sets whether the offscreen screen color is overridden by the SDK.
   * Use true to use the color information from the SDK, or false to use the color information from the model.
   *
   * @param offscreenIndex Offscreen index
   * @param value true enable override, false to disable
   */
  setOffscreenScreenColorEnabled(offscreenIndex, value) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenScreenColorEnabled"
    )) {
      return;
    }
    this._userOffscreenScreenColors[offscreenIndex].isOverridden = value;
  }
  /**
   * Checks whether the offscreen screen color is overridden by the SDK.
   *
   * @param offscreenIndex Offscreen index
   *
   * @return true if the color information from the SDK is used; otherwise false.
   */
  getOffscreenScreenColorEnabled(offscreenIndex) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "getOffscreenScreenColorEnabled"
    )) {
      return false;
    }
    return this._userOffscreenScreenColors[offscreenIndex].isOverridden;
  }
  /**
   * Sets the multiply color of the offscreen.
   *
   * @param offscreenIndex Offsscreen index
   * @param color Multiply color to be set (CubismTextureColor)
   */
  setOffscreenMultiplyColorByTextureColor(offscreenIndex, color) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenMultiplyColorByTextureColor"
    )) {
      return;
    }
    this.setOffscreenMultiplyColorByRGBA(
      offscreenIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the multiply color of the offscreen.
   *
   * @param offscreenIndex Offsscreen index
   * @param r Red value of the multiply color to be set
   * @param g Green value of the multiply color to be set
   * @param b Blue value of the multiply color to be set
   * @param a Alpha value of the multiply color to be set
   */
  setOffscreenMultiplyColorByRGBA(offscreenIndex, r, g, b, a = 1) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenMultiplyColorByRGBA"
    )) {
      return;
    }
    this._userOffscreenMultiplyColors[offscreenIndex].color.r = r;
    this._userOffscreenMultiplyColors[offscreenIndex].color.g = g;
    this._userOffscreenMultiplyColors[offscreenIndex].color.b = b;
    this._userOffscreenMultiplyColors[offscreenIndex].color.a = a;
  }
  /**
   * Returns the multiply color from the list of offscreen.
   *
   * @param offscreenIndex Offsscreen index
   *
   * @return Multiply color (CubismTextureColor)
   */
  getOffscreenMultiplyColor(offscreenIndex) {
    if (!this.isValidOffscreenIndex(offscreenIndex, "getOffscreenMultiplyColor")) {
      return new CubismTextureColor(1, 1, 1, 1);
    }
    if (this.getMultiplyColorEnabled() || this.getOffscreenMultiplyColorEnabled(offscreenIndex)) {
      return this._userOffscreenMultiplyColors[offscreenIndex].color;
    }
    return this._model.getOffscreenMultiplyColor(offscreenIndex);
  }
  /**
   * Sets the screen color of the offscreen.
   *
   * @param offscreenIndex Offsscreen index
   * @param color Screen color to be set (CubismTextureColor)
   */
  setOffscreenScreenColorByTextureColor(offscreenIndex, color) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenScreenColorByTextureColor"
    )) {
      return;
    }
    this.setOffscreenScreenColorByRGBA(
      offscreenIndex,
      color.r,
      color.g,
      color.b,
      color.a
    );
  }
  /**
   * Sets the screen color of the offscreen.
   *
   * @param offscreenIndex Offsscreen index
   * @param r Red value of the screen color to be set
   * @param g Green value of the screen color to be set
   * @param b Blue value of the screen color to be set
   * @param a Alpha value of the screen color to be set
   */
  setOffscreenScreenColorByRGBA(offscreenIndex, r, g, b, a = 1) {
    if (!this.isValidOffscreenIndex(
      offscreenIndex,
      "setOffscreenScreenColorByRGBA"
    )) {
      return;
    }
    this._userOffscreenScreenColors[offscreenIndex].color.r = r;
    this._userOffscreenScreenColors[offscreenIndex].color.g = g;
    this._userOffscreenScreenColors[offscreenIndex].color.b = b;
    this._userOffscreenScreenColors[offscreenIndex].color.a = a;
  }
  /**
   * Returns the screen color from the list of offscreen.
   *
   * @param offscreenIndex Offsscreen index
   *
   * @return Screen color (CubismTextureColor)
   */
  getOffscreenScreenColor(offscreenIndex) {
    if (!this.isValidOffscreenIndex(offscreenIndex, "getOffscreenScreenColor")) {
      return new CubismTextureColor(0, 0, 0, 1);
    }
    if (this.getScreenColorEnabled() || this.getOffscreenScreenColorEnabled(offscreenIndex)) {
      return this._userOffscreenScreenColors[offscreenIndex].color;
    }
    return this._model.getOffscreenScreenColor(offscreenIndex);
  }
  /**
   * Sets the part color with hierarchical propagation (internal method)
   */
  setPartColor(partIndex, r, g, b, a, partColors, drawableColors, offscreenColors) {
    partColors[partIndex].color.r = r;
    partColors[partIndex].color.g = g;
    partColors[partIndex].color.b = b;
    partColors[partIndex].color.a = a;
    if (partColors[partIndex].isOverridden) {
      const offscreenIndices = this._model.getPartOffscreenIndices();
      const offscreenIndex = offscreenIndices[partIndex];
      if (offscreenIndex == NoOffscreenIndex) {
        const partsHierarchy = this._model.getPartsHierarchy();
        if (partsHierarchy && partsHierarchy[partIndex]) {
          for (let i = 0; i < partsHierarchy[partIndex].objects.length; ++i) {
            const objectInfo = partsHierarchy[partIndex].objects[i];
            if (objectInfo.objectType === 0 /* CubismModelObjectType_Drawable */) {
              const drawableIndex = objectInfo.objectIndex;
              drawableColors[drawableIndex].color.r = r;
              drawableColors[drawableIndex].color.g = g;
              drawableColors[drawableIndex].color.b = b;
              drawableColors[drawableIndex].color.a = a;
            } else {
              const childPartIndex = objectInfo.objectIndex;
              this.setPartColor(
                childPartIndex,
                r,
                g,
                b,
                a,
                partColors,
                drawableColors,
                offscreenColors
              );
            }
          }
        }
      } else {
        offscreenColors[offscreenIndex].color.r = r;
        offscreenColors[offscreenIndex].color.g = g;
        offscreenColors[offscreenIndex].color.b = b;
        offscreenColors[offscreenIndex].color.a = a;
      }
    }
  }
  /**
   * Sets the part color enabled flag with hierarchical propagation (internal method)
   */
  setPartColorEnabled(partIndex, value, partColors, drawableColors, offscreenColors) {
    partColors[partIndex].isOverridden = value;
    const offscreenIndices = this._model.getPartOffscreenIndices();
    const offscreenIndex = offscreenIndices[partIndex];
    if (offscreenIndex == NoOffscreenIndex) {
      const partsHierarchy = this._model.getPartsHierarchy();
      if (partsHierarchy && partsHierarchy[partIndex]) {
        for (let i = 0; i < partsHierarchy[partIndex].objects.length; ++i) {
          const objectInfo = partsHierarchy[partIndex].objects[i];
          if (objectInfo.objectType === 0 /* CubismModelObjectType_Drawable */) {
            const drawableIndex = objectInfo.objectIndex;
            drawableColors[drawableIndex].isOverridden = value;
            if (value) {
              drawableColors[drawableIndex].color.r = partColors[partIndex].color.r;
              drawableColors[drawableIndex].color.g = partColors[partIndex].color.g;
              drawableColors[drawableIndex].color.b = partColors[partIndex].color.b;
              drawableColors[drawableIndex].color.a = partColors[partIndex].color.a;
            }
          } else {
            const childPartIndex = objectInfo.objectIndex;
            if (value) {
              partColors[childPartIndex].color.r = partColors[partIndex].color.r;
              partColors[childPartIndex].color.g = partColors[partIndex].color.g;
              partColors[childPartIndex].color.b = partColors[partIndex].color.b;
              partColors[childPartIndex].color.a = partColors[partIndex].color.a;
            }
            this.setPartColorEnabled(
              childPartIndex,
              value,
              partColors,
              drawableColors,
              offscreenColors
            );
          }
        }
      }
    } else {
      offscreenColors[offscreenIndex].isOverridden = value;
      if (value) {
        offscreenColors[offscreenIndex].color.r = partColors[partIndex].color.r;
        offscreenColors[offscreenIndex].color.g = partColors[partIndex].color.g;
        offscreenColors[offscreenIndex].color.b = partColors[partIndex].color.b;
        offscreenColors[offscreenIndex].color.a = partColors[partIndex].color.a;
      }
    }
  }
};

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismmodel.ts
var NoParentIndex = -1;
var NoOffscreenIndex = -1;
var CubismColorBlend = ((CubismColorBlend2) => {
  CubismColorBlend2[CubismColorBlend2["ColorBlend_None"] = -1] = "ColorBlend_None";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Normal"] = Live2DCubismCore.ColorBlendType_Normal] = "ColorBlend_Normal";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_AddGlow"] = Live2DCubismCore.ColorBlendType_AddGlow] = "ColorBlend_AddGlow";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Add"] = Live2DCubismCore.ColorBlendType_Add] = "ColorBlend_Add";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Darken"] = Live2DCubismCore.ColorBlendType_Darken] = "ColorBlend_Darken";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Multiply"] = Live2DCubismCore.ColorBlendType_Multiply] = "ColorBlend_Multiply";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_ColorBurn"] = Live2DCubismCore.ColorBlendType_ColorBurn] = "ColorBlend_ColorBurn";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_LinearBurn"] = Live2DCubismCore.ColorBlendType_LinearBurn] = "ColorBlend_LinearBurn";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Lighten"] = Live2DCubismCore.ColorBlendType_Lighten] = "ColorBlend_Lighten";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Screen"] = Live2DCubismCore.ColorBlendType_Screen] = "ColorBlend_Screen";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_ColorDodge"] = Live2DCubismCore.ColorBlendType_ColorDodge] = "ColorBlend_ColorDodge";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Overlay"] = Live2DCubismCore.ColorBlendType_Overlay] = "ColorBlend_Overlay";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_SoftLight"] = Live2DCubismCore.ColorBlendType_SoftLight] = "ColorBlend_SoftLight";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_HardLight"] = Live2DCubismCore.ColorBlendType_HardLight] = "ColorBlend_HardLight";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_LinearLight"] = Live2DCubismCore.ColorBlendType_LinearLight] = "ColorBlend_LinearLight";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Hue"] = Live2DCubismCore.ColorBlendType_Hue] = "ColorBlend_Hue";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_Color"] = Live2DCubismCore.ColorBlendType_Color] = "ColorBlend_Color";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_AddCompatible"] = Live2DCubismCore.ColorBlendType_AddCompatible] = "ColorBlend_AddCompatible";
  CubismColorBlend2[CubismColorBlend2["ColorBlend_MultiplyCompatible"] = Live2DCubismCore.ColorBlendType_MultiplyCompatible] = "ColorBlend_MultiplyCompatible";
  return CubismColorBlend2;
})(CubismColorBlend || {});
var CubismAlphaBlend = /* @__PURE__ */ ((CubismAlphaBlend2) => {
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_None"] = -1] = "AlphaBlend_None";
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_Over"] = 0] = "AlphaBlend_Over";
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_Atop"] = 1] = "AlphaBlend_Atop";
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_Out"] = 2] = "AlphaBlend_Out";
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_ConjointOver"] = 3] = "AlphaBlend_ConjointOver";
  CubismAlphaBlend2[CubismAlphaBlend2["AlphaBlend_DisjointOver"] = 4] = "AlphaBlend_DisjointOver";
  return CubismAlphaBlend2;
})(CubismAlphaBlend || {});
var ParameterRepeatData = class {
  /**
   * Constructor
   *
   * @param isOverridden whether to be overriden
   * @param isParameterRepeated override flag for settings
   */
  constructor(isOverridden = false, isParameterRepeated = false) {
    this.isOverridden = isOverridden;
    this.isParameterRepeated = isParameterRepeated;
  }
};
var CullingData = class {
  /**
   * コンストラクタ
   *
   * @param isOverridden
   * @param isCulling
   */
  constructor(isOverridden = false, isCulling = false) {
    this.isOverridden = isOverridden;
    this.isCulling = isCulling;
  }
};
var PartChildDrawObjects = class {
  constructor(drawableIndices = new Array(), offscreenIndices = new Array()) {
    this.drawableIndices = drawableIndices;
    this.offscreenIndices = offscreenIndices;
  }
};
var CubismModelObjectInfo = class {
  // オブジェクトインデックス
  constructor(objectIndex, objectType) {
    this.objectIndex = objectIndex;
    this.objectType = objectType;
  }
};
var CubismModelPartInfo = class {
  constructor(objects = new Array(), childDrawObjects = new PartChildDrawObjects()) {
    this.objects = objects;
    this.childDrawObjects = childDrawObjects;
  }
  // 子オブジェクト数を返す関数
  getChildObjectCount() {
    return this.objects.length;
  }
};
var CubismModel = class {
  /**
   * モデルのパラメータの更新
   */
  update() {
    this._model.update();
    this._model.drawables.resetDynamicFlags();
  }
  /**
   * PixelsPerUnitを取得する
   * @return PixelsPerUnit
   */
  getPixelsPerUnit() {
    if (this._model == null) {
      return 0;
    }
    return this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの幅を取得する
   */
  getCanvasWidth() {
    if (this._model == null) {
      return 0;
    }
    return this._model.canvasinfo.CanvasWidth / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * キャンバスの高さを取得する
   */
  getCanvasHeight() {
    if (this._model == null) {
      return 0;
    }
    return this._model.canvasinfo.CanvasHeight / this._model.canvasinfo.PixelsPerUnit;
  }
  /**
   * パラメータを保存する
   */
  saveParameters() {
    const parameterCount = this._model.parameters.count;
    const savedParameterCount = this._savedParameters.length;
    for (let i = 0; i < parameterCount; ++i) {
      if (i < savedParameterCount) {
        this._savedParameters[i] = this._parameterValues[i];
      } else {
        this._savedParameters.push(this._parameterValues[i]);
      }
    }
  }
  /**
   * 乗算色・スクリーン色管理クラスを取得する
   *
   * @return CubismModelMultiplyAndScreenColorのインスタンス
   */
  getOverrideMultiplyAndScreenColor() {
    return this._overrideMultiplyAndScreenColor;
  }
  /**
   * Checks whether parameter repetition is performed for the entire model.
   *
   * @return true if parameter repetition is performed for the entire model; otherwise returns false.
   */
  getOverrideFlagForModelParameterRepeat() {
    return this._isOverriddenParameterRepeat;
  }
  /**
   * Sets whether parameter repetition is performed for the entire model.
   * Use true to perform parameter repetition for the entire model, or false to not perform it.
   */
  setOverrideFlagForModelParameterRepeat(isRepeat) {
    this._isOverriddenParameterRepeat = isRepeat;
  }
  /**
   * Returns the flag indicating whether to override the parameter repeat.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if the parameter repeat is overridden, false otherwise.
   */
  getOverrideFlagForParameterRepeat(parameterIndex) {
    return this._userParameterRepeatDataList[parameterIndex].isOverridden;
  }
  /**
   * Sets the flag indicating whether to override the parameter repeat.
   *
   * @param parameterIndex Parameter index
   * @param value true if it is to be overridden; otherwise, false.
   */
  setOverrideFlagForParameterRepeat(parameterIndex, value) {
    this._userParameterRepeatDataList[parameterIndex].isOverridden = value;
  }
  /**
   * Returns the repeat flag.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if repeating, false otherwise.
   */
  getRepeatFlagForParameterRepeat(parameterIndex) {
    return this._userParameterRepeatDataList[parameterIndex].isParameterRepeated;
  }
  /**
   * Sets the repeat flag.
   *
   * @param parameterIndex Parameter index
   * @param value true to enable repeating, false otherwise.
   */
  setRepeatFlagForParameterRepeat(parameterIndex, value) {
    this._userParameterRepeatDataList[parameterIndex].isParameterRepeated = value;
  }
  /**
   * Drawableのカリング情報を取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   *
   * @return  Drawableのカリング情報
   */
  getDrawableCulling(drawableIndex) {
    if (this.getOverrideFlagForModelCullings() || this.getOverrideFlagForDrawableCullings(drawableIndex)) {
      return this._userDrawableCullings[drawableIndex].isCulling;
    }
    const constantFlags = this._model.drawables.constantFlags;
    return !Live2DCubismCore.Utils.hasIsDoubleSidedBit(
      constantFlags[drawableIndex]
    );
  }
  /**
   * Drawableのカリング情報を設定する。
   *
   * @param drawableIndex Drawableのインデックス
   * @param isCulling カリング情報
   */
  setDrawableCulling(drawableIndex, isCulling) {
    this._userDrawableCullings[drawableIndex].isCulling = isCulling;
  }
  /**
   * Offscreenのカリング情報を取得する。
   *
   * @param   offscreenIndex   Offscreenのインデックス
   *
   * @return  Offscreenのカリング情報
   */
  getOffscreenCulling(offscreenIndex) {
    if (this.getOverrideFlagForModelCullings() || this.getOverrideFlagForOffscreenCullings(offscreenIndex)) {
      return this._userOffscreenCullings[offscreenIndex].isCulling;
    }
    const constantFlags = this._model.offscreens.constantFlags;
    return !Live2DCubismCore.Utils.hasIsDoubleSidedBit(
      constantFlags[offscreenIndex]
    );
  }
  /**
   * Offscreenのカリング設定を設定する。
   *
   * @param offscreenIndex Offscreenのインデックス
   * @param isCulling カリング情報
   */
  setOffscreenCulling(offscreenIndex, isCulling) {
    this._userOffscreenCullings[offscreenIndex].isCulling = isCulling;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするか。
   *
   * @return  true    ->  SDK上のカリング設定を使用
   *          false   ->  モデルのカリング設定を使用
   */
  getOverrideFlagForModelCullings() {
    return this._isOverriddenCullings;
  }
  /**
   * SDKからモデル全体のカリング設定を上書きするかを設定する。
   *
   * @param isOverriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverrideFlagForModelCullings(isOverriddenCullings) {
    this._isOverriddenCullings = isOverriddenCullings;
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @return  true    ->  SDK上のカリング設定を使用
   *          false   ->  モデルのカリング設定を使用
   */
  getOverrideFlagForDrawableCullings(drawableIndex) {
    return this._userDrawableCullings[drawableIndex].isOverridden;
  }
  /**
   * @param offscreenIndex Offscreenのインデックス
   * @return  true    ->  SDK上のカリング設定を使用
   *          false   ->  モデルのカリング設定を使用
   */
  getOverrideFlagForOffscreenCullings(offscreenIndex) {
    return this._userOffscreenCullings[offscreenIndex].isOverridden;
  }
  /**
   *
   * @param drawableIndex Drawableのインデックス
   * @param isOverriddenCullings SDK上のカリング設定を使うならtrue、モデルのカリング設定を使うならfalse
   */
  setOverrideFlagForDrawableCullings(drawableIndex, isOverriddenCullings) {
    this._userDrawableCullings[drawableIndex].isOverridden = isOverriddenCullings;
  }
  /**
   * モデルの不透明度を取得する
   *
   * @return 不透明度の値
   */
  getModelOapcity() {
    return this._modelOpacity;
  }
  /**
   * モデルの不透明度を設定する
   *
   * @param value 不透明度の値
   */
  setModelOapcity(value) {
    this._modelOpacity = value;
  }
  /**
   * モデルを取得
   */
  getModel() {
    return this._model;
  }
  /**
   * パーツのインデックスを取得
   * @param partId パーツのID
   * @return パーツのインデックス
   */
  getPartIndex(partId) {
    let partIndex;
    const partCount = this._model.parts.count;
    for (partIndex = 0; partIndex < partCount; ++partIndex) {
      if (partId == this._partIds[partIndex]) {
        return partIndex;
      }
    }
    if (this._notExistPartId.has(partId)) {
      return this._notExistPartId.get(partId);
    }
    partIndex = partCount + this._notExistPartId.size;
    this._notExistPartId.set(partId, partIndex);
    this._notExistPartOpacities.set(partIndex, null);
    return partIndex;
  }
  /**
   * パーツのIDを取得する。
   *
   * @param partIndex 取得するパーツのインデックス
   * @return パーツのID
   */
  getPartId(partIndex) {
    const partId = this._model.parts.ids[partIndex];
    return CubismFramework.getIdManager().getId(partId);
  }
  /**
   * パーツの個数の取得
   * @return パーツの個数
   */
  getPartCount() {
    const partCount = this._model.parts.count;
    return partCount;
  }
  /**
   * パーツのオフスクリーンインデックスの取得
   * @param partIndex パーツのインデックス
   * @return オフスクリーンインデックスのリスト
   */
  getPartOffscreenIndices() {
    const offscreenIndices = this._model.parts.offscreenIndices;
    return offscreenIndices;
  }
  /**
   * パーツの親パーツインデックスのリストを取得
   *
   * @return パーツの親パーツインデックスのリスト
   */
  getPartParentPartIndices() {
    const parentIndices = this._model.parts.parentIndices;
    return parentIndices;
  }
  /**
   * パーツの不透明度の設定(Index)
   * @param partIndex パーツのインデックス
   * @param opacity 不透明度
   */
  setPartOpacityByIndex(partIndex, opacity2) {
    if (this._notExistPartOpacities.has(partIndex)) {
      this._notExistPartOpacities.set(partIndex, opacity2);
      return;
    }
    CSM_ASSERT(0 <= partIndex && partIndex < this.getPartCount());
    this._partOpacities[partIndex] = opacity2;
  }
  /**
   * パーツの不透明度の設定(Id)
   * @param partId パーツのID
   * @param opacity パーツの不透明度
   */
  setPartOpacityById(partId, opacity2) {
    const index = this.getPartIndex(partId);
    if (index < 0) {
      return;
    }
    this.setPartOpacityByIndex(index, opacity2);
  }
  /**
   * パーツの不透明度の取得(index)
   * @param partIndex パーツのインデックス
   * @return パーツの不透明度
   */
  getPartOpacityByIndex(partIndex) {
    if (this._notExistPartOpacities.has(partIndex)) {
      return this._notExistPartOpacities.get(partIndex);
    }
    CSM_ASSERT(0 <= partIndex && partIndex < this.getPartCount());
    return this._partOpacities[partIndex];
  }
  /**
   * パーツの不透明度の取得(id)
   * @param partId パーツのＩｄ
   * @return パーツの不透明度
   */
  getPartOpacityById(partId) {
    const index = this.getPartIndex(partId);
    if (index < 0) {
      return 0;
    }
    return this.getPartOpacityByIndex(index);
  }
  /**
   * パラメータのインデックスの取得
   * @param パラメータID
   * @return パラメータのインデックス
   */
  getParameterIndex(parameterId) {
    let parameterIndex;
    const idCount = this._model.parameters.count;
    for (parameterIndex = 0; parameterIndex < idCount; ++parameterIndex) {
      if (parameterId != this._parameterIds[parameterIndex]) {
        continue;
      }
      return parameterIndex;
    }
    if (this._notExistParameterId.has(parameterId)) {
      return this._notExistParameterId.get(parameterId);
    }
    parameterIndex = this._model.parameters.count + this._notExistParameterId.size;
    this._notExistParameterId.set(parameterId, parameterIndex);
    this._notExistParameterValues.set(parameterIndex, null);
    return parameterIndex;
  }
  /**
   * パラメータの個数の取得
   * @return パラメータの個数
   */
  getParameterCount() {
    return this._model.parameters.count;
  }
  /**
   * パラメータの種類の取得
   * @param parameterIndex パラメータのインデックス
   * @return csmParameterType_Normal -> 通常のパラメータ
   *          csmParameterType_BlendShape -> ブレンドシェイプパラメータ
   */
  getParameterType(parameterIndex) {
    return this._model.parameters.types[parameterIndex];
  }
  /**
   * パラメータの最大値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最大値
   */
  getParameterMaximumValue(parameterIndex) {
    return this._model.parameters.maximumValues[parameterIndex];
  }
  /**
   * パラメータの最小値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータの最小値
   */
  getParameterMinimumValue(parameterIndex) {
    return this._model.parameters.minimumValues[parameterIndex];
  }
  /**
   * パラメータのデフォルト値の取得
   * @param parameterIndex パラメータのインデックス
   * @return パラメータのデフォルト値
   */
  getParameterDefaultValue(parameterIndex) {
    return this._model.parameters.defaultValues[parameterIndex];
  }
  /**
   * 指定したパラメータindexのIDを取得
   *
   * @param parameterIndex パラメータのインデックス
   * @return パラメータID
   */
  getParameterId(parameterIndex) {
    return CubismFramework.getIdManager().getId(
      this._model.parameters.ids[parameterIndex]
    );
  }
  /**
   * パラメータの値の取得
   * @param parameterIndex    パラメータのインデックス
   * @return パラメータの値
   */
  getParameterValueByIndex(parameterIndex) {
    if (this._notExistParameterValues.has(parameterIndex)) {
      return this._notExistParameterValues.get(parameterIndex);
    }
    CSM_ASSERT(
      0 <= parameterIndex && parameterIndex < this.getParameterCount()
    );
    return this._parameterValues[parameterIndex];
  }
  /**
   * パラメータの値の取得
   * @param parameterId    パラメータのID
   * @return パラメータの値
   */
  getParameterValueById(parameterId) {
    const parameterIndex = this.getParameterIndex(parameterId);
    return this.getParameterValueByIndex(parameterIndex);
  }
  /**
   * パラメータの値の設定
   * @param parameterIndex パラメータのインデックス
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueByIndex(parameterIndex, value, weight = 1) {
    if (this._notExistParameterValues.has(parameterIndex)) {
      this._notExistParameterValues.set(
        parameterIndex,
        weight == 1 ? value : this._notExistParameterValues.get(parameterIndex) * (1 - weight) + value * weight
      );
      return;
    }
    CSM_ASSERT(
      0 <= parameterIndex && parameterIndex < this.getParameterCount()
    );
    if (this.isRepeat(parameterIndex)) {
      value = this.getParameterRepeatValue(parameterIndex, value);
    } else {
      value = this.getParameterClampValue(parameterIndex, value);
    }
    this._parameterValues[parameterIndex] = weight == 1 ? value : this._parameterValues[parameterIndex] = this._parameterValues[parameterIndex] * (1 - weight) + value * weight;
  }
  /**
   * パラメータの値の設定
   * @param parameterId パラメータのID
   * @param value パラメータの値
   * @param weight 重み
   */
  setParameterValueById(parameterId, value, weight = 1) {
    const index = this.getParameterIndex(parameterId);
    this.setParameterValueByIndex(index, value, weight);
  }
  /**
   * パラメータの値の加算(index)
   * @param parameterIndex パラメータインデックス
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueByIndex(parameterIndex, value, weight = 1) {
    this.setParameterValueByIndex(
      parameterIndex,
      this.getParameterValueByIndex(parameterIndex) + value * weight
    );
  }
  /**
   * パラメータの値の加算(id)
   * @param parameterId パラメータＩＤ
   * @param value 加算する値
   * @param weight 重み
   */
  addParameterValueById(parameterId, value, weight = 1) {
    const index = this.getParameterIndex(parameterId);
    this.addParameterValueByIndex(index, value, weight);
  }
  /**
   * Gets whether the parameter has the repeat setting.
   *
   * @param parameterIndex Parameter index
   *
   * @return true if it is set, otherwise returns false.
   */
  isRepeat(parameterIndex) {
    if (this._notExistParameterValues.has(parameterIndex)) {
      return false;
    }
    CSM_ASSERT(
      0 <= parameterIndex && parameterIndex < this.getParameterCount()
    );
    let isRepeat;
    if (this._isOverriddenParameterRepeat || this._userParameterRepeatDataList[parameterIndex].isOverridden) {
      isRepeat = this._userParameterRepeatDataList[parameterIndex].isParameterRepeated;
    } else {
      isRepeat = this._model.parameters.repeats[parameterIndex] != 0;
    }
    return isRepeat;
  }
  /**
   * Returns the calculated result ensuring the value falls within the parameter's range.
   *
   * @param parameterIndex Parameter index
   * @param value Parameter value
   *
   * @return a value that falls within the parameter’s range. If the parameter does not exist, returns it as is.
   */
  getParameterRepeatValue(parameterIndex, value) {
    if (this._notExistParameterValues.has(parameterIndex)) {
      return value;
    }
    CSM_ASSERT(
      0 <= parameterIndex && parameterIndex < this.getParameterCount()
    );
    const maxValue = this._model.parameters.maximumValues[parameterIndex];
    const minValue = this._model.parameters.minimumValues[parameterIndex];
    const valueSize = maxValue - minValue;
    if (maxValue < value) {
      const overValue = CubismMath.mod(value - maxValue, valueSize);
      if (!Number.isNaN(overValue)) {
        value = minValue + overValue;
      } else {
        value = maxValue;
      }
    }
    if (value < minValue) {
      const overValue = CubismMath.mod(minValue - value, valueSize);
      if (!Number.isNaN(overValue)) {
        value = maxValue - overValue;
      } else {
        value = minValue;
      }
    }
    return value;
  }
  /**
   * Returns the result of clamping the value to ensure it falls within the parameter's range.
   *
   * @param parameterIndex Parameter index
   * @param value Parameter value
   *
   * @return the clamped value. If the parameter does not exist, returns it as is.
   */
  getParameterClampValue(parameterIndex, value) {
    if (this._notExistParameterValues.has(parameterIndex)) {
      return value;
    }
    CSM_ASSERT(
      0 <= parameterIndex && parameterIndex < this.getParameterCount()
    );
    const maxValue = this._model.parameters.maximumValues[parameterIndex];
    const minValue = this._model.parameters.minimumValues[parameterIndex];
    return CubismMath.clamp(value, minValue, maxValue);
  }
  /**
   * Returns the repeat of the parameter.
   *
   * @param parameterIndex Parameter index
   *
   * @return the raw data parameter repeat from the Cubism Core.
   */
  getParameterRepeats(parameterIndex) {
    return this._model.parameters.repeats[parameterIndex] != 0;
  }
  /**
   * パラメータの値の乗算
   * @param parameterId パラメータのID
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueById(parameterId, value, weight = 1) {
    const index = this.getParameterIndex(parameterId);
    this.multiplyParameterValueByIndex(index, value, weight);
  }
  /**
   * パラメータの値の乗算
   * @param parameterIndex パラメータのインデックス
   * @param value 乗算する値
   * @param weight 重み
   */
  multiplyParameterValueByIndex(parameterIndex, value, weight = 1) {
    this.setParameterValueByIndex(
      parameterIndex,
      this.getParameterValueByIndex(parameterIndex) * (1 + (value - 1) * weight)
    );
  }
  /**
   * Drawableのインデックスの取得
   * @param drawableId DrawableのID
   * @return Drawableのインデックス
   */
  getDrawableIndex(drawableId) {
    const drawableCount = this._model.drawables.count;
    for (let drawableIndex = 0; drawableIndex < drawableCount; ++drawableIndex) {
      if (this._drawableIds[drawableIndex] == drawableId) {
        return drawableIndex;
      }
    }
    return -1;
  }
  /**
   * Drawableの個数の取得
   * @return drawableの個数
   */
  getDrawableCount() {
    const drawableCount = this._model.drawables.count;
    return drawableCount;
  }
  /**
   * DrawableのIDを取得する
   * @param drawableIndex Drawableのインデックス
   * @return drawableのID
   */
  getDrawableId(drawableIndex) {
    const parameterIds = this._model.drawables.ids;
    return CubismFramework.getIdManager().getId(parameterIds[drawableIndex]);
  }
  /**
   * Drawableの描画順リストの取得
   * @return Drawableの描画順リスト
   */
  getRenderOrders() {
    const renderOrders = this._model.getRenderOrders();
    return renderOrders;
  }
  /**
   * Drawableのテクスチャインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのテクスチャインデックス
   */
  getDrawableTextureIndex(drawableIndex) {
    const textureIndices = this._model.drawables.textureIndices;
    return textureIndices[drawableIndex];
  }
  /**
   * DrawableのVertexPositionsの変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの頂点情報が変化したかを取得する。
   *
   * @param   drawableIndex   Drawableのインデックス
   * @return  true    Drawableの頂点情報が直近のCubismModel.update関数で変化した
   *          false   Drawableの頂点情報が直近のCubismModel.update関数で変化していない
   */
  getDrawableDynamicFlagVertexPositionsDidChange(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVertexPositionsDidChangeBit(
      dynamicFlags[drawableIndex]
    );
  }
  /**
   * Drawableの頂点インデックスの個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスの個数
   */
  getDrawableVertexIndexCount(drawableIndex) {
    const indexCounts = this._model.drawables.indexCounts;
    return indexCounts[drawableIndex];
  }
  /**
   * Drawableの頂点の個数の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点の個数
   */
  getDrawableVertexCount(drawableIndex) {
    const vertexCounts = this._model.drawables.vertexCounts;
    return vertexCounts[drawableIndex];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertices(drawableIndex) {
    return this.getDrawableVertexPositions(drawableIndex);
  }
  /**
   * Drawableの頂点インデックスリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点インデックスリスト
   */
  getDrawableVertexIndices(drawableIndex) {
    const indicesArray = this._model.drawables.indices;
    return indicesArray[drawableIndex];
  }
  /**
   * Drawableの頂点リストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点リスト
   */
  getDrawableVertexPositions(drawableIndex) {
    const verticesArray = this._model.drawables.vertexPositions;
    return verticesArray[drawableIndex];
  }
  /**
   * Drawableの頂点のUVリストの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの頂点UVリスト
   */
  getDrawableVertexUvs(drawableIndex) {
    const uvsArray = this._model.drawables.vertexUvs;
    return uvsArray[drawableIndex];
  }
  /**
   * Drawableの不透明度の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの不透明度
   */
  getDrawableOpacity(drawableIndex) {
    const opacities = this._model.drawables.opacities;
    return opacities[drawableIndex];
  }
  /**
   * Drawableの乗算色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの乗算色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableMultiplyColor(drawableIndex) {
    if (this._drawableMultiplyColors == null) {
      this._drawableMultiplyColors = new Array(
        this._model.drawables.count
      );
      this._drawableMultiplyColors.fill(new CubismTextureColor());
    }
    const multiplyColors = this._model.drawables.multiplyColors;
    const index = drawableIndex * 4;
    this._drawableMultiplyColors[drawableIndex].r = multiplyColors[index];
    this._drawableMultiplyColors[drawableIndex].g = multiplyColors[index + 1];
    this._drawableMultiplyColors[drawableIndex].b = multiplyColors[index + 2];
    this._drawableMultiplyColors[drawableIndex].a = multiplyColors[index + 3];
    return this._drawableMultiplyColors[drawableIndex];
  }
  /**
   * Drawableのスクリーン色の取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのスクリーン色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getDrawableScreenColor(drawableIndex) {
    if (this._drawableScreenColors == null) {
      this._drawableScreenColors = new Array(
        this._model.drawables.count
      );
      this._drawableScreenColors.fill(new CubismTextureColor());
    }
    const screenColors = this._model.drawables.screenColors;
    const index = drawableIndex * 4;
    this._drawableScreenColors[drawableIndex].r = screenColors[index];
    this._drawableScreenColors[drawableIndex].g = screenColors[index + 1];
    this._drawableScreenColors[drawableIndex].b = screenColors[index + 2];
    this._drawableScreenColors[drawableIndex].a = screenColors[index + 3];
    return this._drawableScreenColors[drawableIndex];
  }
  /**
   * Offscreenの乗算色の取得
   * @param offscreenIndex Offscreenのインデックス
   * @return Offscreenの乗算色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getOffscreenMultiplyColor(offscreenIndex) {
    if (this._offscreenMultiplyColors == null) {
      this._offscreenMultiplyColors = new Array(
        this._model.offscreens.count
      );
      this._offscreenMultiplyColors.fill(new CubismTextureColor());
    }
    const multiplyColors = this._model.offscreens.multiplyColors;
    const index = offscreenIndex * 4;
    this._offscreenMultiplyColors[offscreenIndex].r = multiplyColors[index];
    this._offscreenMultiplyColors[offscreenIndex].g = multiplyColors[index + 1];
    this._offscreenMultiplyColors[offscreenIndex].b = multiplyColors[index + 2];
    this._offscreenMultiplyColors[offscreenIndex].a = multiplyColors[index + 3];
    return this._offscreenMultiplyColors[offscreenIndex];
  }
  /**
   * Offscreenのスクリーン色の取得
   * @param offscreenIndex Offscreenのインデックス
   * @return Offscreenのスクリーン色(RGBA)
   * スクリーン色はRGBAで取得されるが、Aは必ず0
   */
  getOffscreenScreenColor(offscreenIndex) {
    if (this._offscreenScreenColors == null) {
      this._offscreenScreenColors = new Array(
        this._model.offscreens.count
      );
      this._offscreenScreenColors.fill(new CubismTextureColor());
    }
    const screenColors = this._model.offscreens.screenColors;
    const index = offscreenIndex * 4;
    this._offscreenScreenColors[offscreenIndex].r = screenColors[index];
    this._offscreenScreenColors[offscreenIndex].g = screenColors[index + 1];
    this._offscreenScreenColors[offscreenIndex].b = screenColors[index + 2];
    this._offscreenScreenColors[offscreenIndex].a = screenColors[index + 3];
    return this._offscreenScreenColors[offscreenIndex];
  }
  /**
   * Drawableの親パーツのインデックスの取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableの親パーツのインデックス
   */
  getDrawableParentPartIndex(drawableIndex) {
    return this._model.drawables.parentPartIndices[drawableIndex];
  }
  /**
   * Drawableのブレンドモードを取得
   * @param drawableIndex Drawableのインデックス
   * @return drawableのブレンドモード
   */
  getDrawableBlendMode(drawableIndex) {
    const constantFlags = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasBlendAdditiveBit(
      constantFlags[drawableIndex]
    ) ? 1 /* CubismBlendMode_Additive */ : Live2DCubismCore.Utils.hasBlendMultiplicativeBit(
      constantFlags[drawableIndex]
    ) ? 2 /* CubismBlendMode_Multiplicative */ : 0 /* CubismBlendMode_Normal */;
  }
  /**
   * Drawableのカラーブレンドの取得(Cubism 5.3 以降)
   *
   * @param drawableIndex Drawableのインデックス
   * @return Drawableのカラーブレンド
   */
  getDrawableColorBlend(drawableIndex) {
    if (this._drawableColorBlends[drawableIndex] == -1 /* ColorBlend_None */) {
      this._drawableColorBlends[drawableIndex] = this._model.drawables.blendModes[drawableIndex] & 255;
    }
    return this._drawableColorBlends[drawableIndex];
  }
  /**
   * Drawableのアルファブレンドの取得(Cubism 5.3 以降)
   *
   * @param drawableIndex Drawableのインデックス
   * @return Drawableのアルファブレンド
   */
  getDrawableAlphaBlend(drawableIndex) {
    if (this._drawableAlphaBlends[drawableIndex] == -1 /* AlphaBlend_None */) {
      this._drawableAlphaBlends[drawableIndex] = this._model.drawables.blendModes[drawableIndex] >> 8 & 255;
    }
    return this._drawableAlphaBlends[drawableIndex];
  }
  /**
   * Drawableのマスクの反転使用の取得
   *
   * Drawableのマスク使用時の反転設定を取得する。
   * マスクを使用しない場合は無視される。
   *
   * @param drawableIndex Drawableのインデックス
   * @return Drawableの反転設定
   */
  getDrawableInvertedMaskBit(drawableIndex) {
    const constantFlags = this._model.drawables.constantFlags;
    return Live2DCubismCore.Utils.hasIsInvertedMaskBit(
      constantFlags[drawableIndex]
    );
  }
  /**
   * Drawableのクリッピングマスクリストの取得
   * @return Drawableのクリッピングマスクリスト
   */
  getDrawableMasks() {
    const masks = this._model.drawables.masks;
    return masks;
  }
  /**
   * Drawableのクリッピングマスクの個数リストの取得
   * @return Drawableのクリッピングマスクの個数リスト
   */
  getDrawableMaskCounts() {
    const maskCounts = this._model.drawables.maskCounts;
    return maskCounts;
  }
  /**
   * クリッピングマスクの使用状態
   *
   * @return true クリッピングマスクを使用している
   * @return false クリッピングマスクを使用していない
   */
  isUsingMasking() {
    for (let d = 0; d < this._model.drawables.count; ++d) {
      if (this._model.drawables.maskCounts[d] <= 0) {
        continue;
      }
      return true;
    }
    return false;
  }
  /**
   * Offscreenでクリッピングマスクを使用しているかどうかを取得
   *
   * @return true クリッピングマスクをオフスクリーンで使用している
   */
  isUsingMaskingForOffscreen() {
    for (let d = 0; d < this.getOffscreenCount(); ++d) {
      if (this._model.offscreens.maskCounts[d] <= 0) {
        continue;
      }
      return true;
    }
    return false;
  }
  /**
   * Drawableの表示情報を取得する
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableが表示
   * @return false Drawableが非表示
   */
  getDrawableDynamicFlagIsVisible(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasIsVisibleBit(dynamicFlags[drawableIndex]);
  }
  /**
   * DrawableのDrawOrderの変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableのdrawOrderが変化したかを取得する。
   * drawOrderはartMesh上で指定する0から1000の情報
   * @param drawableIndex drawableのインデックス
   * @return true drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false drawableの不透明度が直近のCubismModel.update関数で変化している
   */
  getDrawableDynamicFlagVisibilityDidChange(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasVisibilityDidChangeBit(
      dynamicFlags[drawableIndex]
    );
  }
  /**
   * Drawableの不透明度の変化情報の取得
   *
   * 直近のCubismModel.update関数でdrawableの不透明度が変化したかを取得する。
   *
   * @param drawableIndex drawableのインデックス
   * @return true Drawableの不透明度が直近のCubismModel.update関数で変化した
   * @return false Drawableの不透明度が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagOpacityDidChange(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasOpacityDidChangeBit(
      dynamicFlags[drawableIndex]
    );
  }
  /**
   * Drawableの描画順序の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの描画の順序が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの描画の順序が直近のCubismModel.update関数で変化した
   * @return false Drawableの描画の順序が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagRenderOrderDidChange(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasRenderOrderDidChangeBit(
      dynamicFlags[drawableIndex]
    );
  }
  /**
   * Drawableの乗算色・スクリーン色の変化情報の取得
   *
   * 直近のCubismModel.update関数でDrawableの乗算色・スクリーン色が変化したかを取得する。
   *
   * @param drawableIndex Drawableのインデックス
   * @return true Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化した
   * @return false Drawableの乗算色・スクリーン色が直近のCubismModel.update関数で変化してない
   */
  getDrawableDynamicFlagBlendColorDidChange(drawableIndex) {
    const dynamicFlags = this._model.drawables.dynamicFlags;
    return Live2DCubismCore.Utils.hasBlendColorDidChangeBit(
      dynamicFlags[drawableIndex]
    );
  }
  /**
   * オフスクリーンの個数を取得する
   * @return オフスクリーンの個数
   */
  getOffscreenCount() {
    return this._model.offscreens.count;
  }
  /**
   * Offscreenのカラーブレンドの取得(Cubism 5.3 以降)
   *
   * @param offscreenIndex Offscreenのインデックス
   * @return Offscreenのカラーブレンド
   */
  getOffscreenColorBlend(offscreenIndex) {
    if (this._offscreenColorBlends[offscreenIndex] == -1 /* ColorBlend_None */) {
      this._offscreenColorBlends[offscreenIndex] = this._model.offscreens.blendModes[offscreenIndex] & 255;
    }
    return this._offscreenColorBlends[offscreenIndex];
  }
  /**
   * Offscreenのアルファブレンドの取得(Cubism 5.3 以降)
   *
   * @param offscreenIndex Offscreenのインデックス
   * @return Offscreenのアルファブレンド
   */
  getOffscreenAlphaBlend(offscreenIndex) {
    if (this._offscreenAlphaBlends[offscreenIndex] == -1 /* AlphaBlend_None */) {
      this._offscreenAlphaBlends[offscreenIndex] = this._model.offscreens.blendModes[offscreenIndex] >> 8 & 255;
    }
    return this._offscreenAlphaBlends[offscreenIndex];
  }
  /**
   * オフスクリーンのオーナーインデックス配列を取得する
   * @return オフスクリーンのオーナーインデックス配列
   */
  getOffscreenOwnerIndices() {
    return this._model.offscreens.ownerIndices;
  }
  /**
   * オフスクリーンの不透明度を取得
   * @param offscreenIndex オフスクリーンのインデックス
   * @return 不透明度
   */
  getOffscreenOpacity(offscreenIndex) {
    if (offscreenIndex < 0 || offscreenIndex >= this._model.offscreens.count) {
      return 1;
    }
    return this._model.offscreens.opacities[offscreenIndex];
  }
  /**
   * オフスクリーンのクリッピングマスクリストの取得
   * @return オフスクリーンのクリッピングマスクリスト
   */
  getOffscreenMasks() {
    return this._model.offscreens.masks;
  }
  /**
   * オフスクリーンのクリッピングマスクの個数リストの取得
   * @return オフスクリーンのクリッピングマスクの個数リスト
   */
  getOffscreenMaskCounts() {
    return this._model.offscreens.maskCounts;
  }
  /**
   * オフスクリーンのマスク反転設定を取得する
   * @param offscreenIndex オフスクリーンのインデックス
   * @return オフスクリーンのマスク反転設定
   */
  getOffscreenInvertedMask(offscreenIndex) {
    const constantFlags = this._model.offscreens.constantFlags;
    return Live2DCubismCore.Utils.hasIsInvertedMaskBit(
      constantFlags[offscreenIndex]
    );
  }
  /**
   * ブレンドモード使用判定
   * @return ブレンドモードを使用しているか
   */
  isBlendModeEnabled() {
    return this._isBlendModeEnabled;
  }
  /**
   * 保存されたパラメータの読み込み
   */
  loadParameters() {
    let parameterCount = this._model.parameters.count;
    const savedParameterCount = this._savedParameters.length;
    if (parameterCount > savedParameterCount) {
      parameterCount = savedParameterCount;
    }
    for (let i = 0; i < parameterCount; ++i) {
      this._parameterValues[i] = this._savedParameters[i];
    }
  }
  /**
   * 初期化する
   */
  initialize() {
    CSM_ASSERT(this._model);
    this._parameterValues = this._model.parameters.values;
    this._partOpacities = this._model.parts.opacities;
    this._offscreenOpacities = this._model.offscreens.opacities;
    this._parameterMaximumValues = this._model.parameters.maximumValues;
    this._parameterMinimumValues = this._model.parameters.minimumValues;
    {
      const parameterIds = this._model.parameters.ids;
      const parameterCount = this._model.parameters.count;
      this._parameterIds.length = parameterCount;
      this._userParameterRepeatDataList.length = parameterCount;
      for (let i = 0; i < parameterCount; ++i) {
        this._parameterIds[i] = CubismFramework.getIdManager().getId(
          parameterIds[i]
        );
        this._userParameterRepeatDataList[i] = new ParameterRepeatData(
          false,
          false
        );
      }
    }
    const partCount = this._model.parts.count;
    {
      const partIds = this._model.parts.ids;
      this._partIds.length = partCount;
      for (let i = 0; i < partCount; ++i) {
        this._partIds[i] = CubismFramework.getIdManager().getId(partIds[i]);
      }
    }
    {
      const drawableIds = this._model.drawables.ids;
      const drawableCount = this._model.drawables.count;
      this._userDrawableCullings.length = drawableCount;
      const userCulling = new CullingData(false, false);
      this._userOffscreenCullings.length = this._model.offscreens.count;
      const userOffscreenCulling = new CullingData(false, false);
      {
        for (let i = 0; i < drawableCount; ++i) {
          this._drawableIds.push(
            CubismFramework.getIdManager().getId(drawableIds[i])
          );
          this._userDrawableCullings[i] = userCulling;
        }
      }
      {
        for (let i = 0; i < this._model.offscreens.count; ++i) {
          this._userOffscreenCullings[i] = userOffscreenCulling;
        }
      }
      if (this.getOffscreenCount() > 0) {
        this._isBlendModeEnabled = true;
      } else {
        const blendModes = this._model.drawables.blendModes;
        for (let i = 0; i < drawableCount; ++i) {
          const colorBlendType = this.getDrawableColorBlend(i);
          const alphaBlendType = this.getDrawableAlphaBlend(i);
          if (!(colorBlendType == CubismColorBlend.ColorBlend_Normal && alphaBlendType == 0 /* AlphaBlend_Over */) && colorBlendType != CubismColorBlend.ColorBlend_AddCompatible && colorBlendType != CubismColorBlend.ColorBlend_MultiplyCompatible) {
            this._isBlendModeEnabled = true;
            break;
          }
        }
      }
      this.setupPartsHierarchy();
      const offscreenCount = this.getOffscreenCount();
      this._overrideMultiplyAndScreenColor.initialize(
        partCount,
        drawableCount,
        offscreenCount
      );
    }
  }
  /**
   * パーツ階層構造を取得する
   * @return パーツ階層構造の配列
   */
  getPartsHierarchy() {
    return this._partsHierarchy;
  }
  /**
   * パーツ階層構造をセットアップする
   */
  setupPartsHierarchy() {
    this._partsHierarchy.length = 0;
    const partCount = this.getPartCount();
    this._partsHierarchy.length = partCount;
    for (let i = 0; i < partCount; ++i) {
      const partInfo = new CubismModelPartInfo();
      this._partsHierarchy[i] = partInfo;
    }
    for (let i = 0; i < partCount; ++i) {
      const parentPartIndex = this.getPartParentPartIndices()[i];
      if (parentPartIndex === NoParentIndex) {
        continue;
      }
      for (let partIndex = 0; partIndex < this._partsHierarchy.length; ++partIndex) {
        if (partIndex === parentPartIndex) {
          const objectInfo = new CubismModelObjectInfo(
            i,
            1 /* CubismModelObjectType_Parts */
          );
          this._partsHierarchy[partIndex].objects.push(objectInfo);
          break;
        }
      }
    }
    const drawableCount = this.getDrawableCount();
    for (let i = 0; i < drawableCount; ++i) {
      const parentPartIndex = this.getDrawableParentPartIndex(i);
      if (parentPartIndex === NoParentIndex) {
        continue;
      }
      for (let partIndex = 0; partIndex < this._partsHierarchy.length; ++partIndex) {
        if (partIndex === parentPartIndex) {
          const objectInfo = new CubismModelObjectInfo(
            i,
            0 /* CubismModelObjectType_Drawable */
          );
          this._partsHierarchy[partIndex].objects.push(objectInfo);
          break;
        }
      }
    }
    for (let i = 0; i < this._partsHierarchy.length; ++i) {
      this.getPartChildDrawObjects(i);
    }
  }
  /**
   * 指定したパーツの子描画オブジェクト情報を取得・構築する
   * @param partInfoIndex パーツ情報のインデックス
   * @return PartChildDrawObjects
   */
  getPartChildDrawObjects(partInfoIndex) {
    if (this._partsHierarchy[partInfoIndex].getChildObjectCount() < 1) {
      return this._partsHierarchy[partInfoIndex].childDrawObjects;
    }
    const childDrawObjects = this._partsHierarchy[partInfoIndex].childDrawObjects;
    if (childDrawObjects.drawableIndices.length !== 0 || childDrawObjects.offscreenIndices.length !== 0) {
      return childDrawObjects;
    }
    const objects = this._partsHierarchy[partInfoIndex].objects;
    for (let i = 0; i < objects.length; ++i) {
      const obj = objects[i];
      if (obj.objectType === 1 /* CubismModelObjectType_Parts */) {
        this.getPartChildDrawObjects(obj.objectIndex);
        const childToChildDrawObjects = this._partsHierarchy[obj.objectIndex].childDrawObjects;
        childDrawObjects.drawableIndices.push(
          ...childToChildDrawObjects.drawableIndices
        );
        childDrawObjects.offscreenIndices.push(
          ...childToChildDrawObjects.offscreenIndices
        );
        const offscreenIndices = this.getOffscreenIndices();
        const offscreenIndex = offscreenIndices ? offscreenIndices[obj.objectIndex] : NoOffscreenIndex;
        if (offscreenIndex !== NoOffscreenIndex) {
          childDrawObjects.offscreenIndices.push(offscreenIndex);
        }
      } else if (obj.objectType === 0 /* CubismModelObjectType_Drawable */) {
        childDrawObjects.drawableIndices.push(obj.objectIndex);
      }
    }
    return childDrawObjects;
  }
  /**
   * パーツのオフスクリーンインデックス配列を取得
   * @return Int32Array offscreenIndices
   */
  getOffscreenIndices() {
    return this._model.parts.offscreenIndices;
  }
  /**
   * コンストラクタ
   * @param model モデル
   */
  constructor(model) {
    this._model = model;
    this._parameterValues = null;
    this._parameterMaximumValues = null;
    this._parameterMinimumValues = null;
    this._partOpacities = null;
    this._offscreenOpacities = null;
    this._savedParameters = new Array();
    this._parameterIds = new Array();
    this._drawableIds = new Array();
    this._partIds = new Array();
    this._isOverriddenParameterRepeat = true;
    this._isOverriddenCullings = false;
    this._modelOpacity = 1;
    this._overrideMultiplyAndScreenColor = new CubismModelMultiplyAndScreenColor(this);
    this._isBlendModeEnabled = false;
    this._drawableColorBlends = null;
    this._drawableAlphaBlends = null;
    this._offscreenColorBlends = null;
    this._offscreenAlphaBlends = null;
    this._drawableMultiplyColors = null;
    this._drawableScreenColors = null;
    this._offscreenMultiplyColors = null;
    this._offscreenScreenColors = null;
    this._userParameterRepeatDataList = new Array();
    this._userDrawableCullings = new Array();
    this._userOffscreenCullings = new Array();
    this._partsHierarchy = new Array();
    this._notExistPartId = /* @__PURE__ */ new Map();
    this._notExistParameterId = /* @__PURE__ */ new Map();
    this._notExistParameterValues = /* @__PURE__ */ new Map();
    this._notExistPartOpacities = /* @__PURE__ */ new Map();
    this._drawableColorBlends = new Array(
      model.drawables.count
    ).fill(-1 /* ColorBlend_None */);
    this._drawableAlphaBlends = new Array(
      model.drawables.count
    ).fill(-1 /* AlphaBlend_None */);
    this._offscreenColorBlends = new Array(
      model.offscreens.count
    ).fill(-1 /* ColorBlend_None */);
    this._offscreenAlphaBlends = new Array(
      model.offscreens.count
    ).fill(-1 /* AlphaBlend_None */);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this._model.release();
    this._model = null;
    this._drawableColorBlends = null;
    this._drawableAlphaBlends = null;
    this._offscreenColorBlends = null;
    this._offscreenAlphaBlends = null;
    this._drawableMultiplyColors = null;
    this._drawableScreenColors = null;
    this._offscreenMultiplyColors = null;
    this._offscreenScreenColors = null;
  }
  // Offscreenのスクリーン色の配列
};
var Live2DCubismFramework28;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismModel = CubismModel;
})(Live2DCubismFramework28 || (Live2DCubismFramework28 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismclippingmanager.ts
var ColorChannelCount = 4;
var ClippingMaskMaxCountOnDefault = 36;
var ClippingMaskMaxCountOnMultiRenderTexture = 32;
var CubismClippingManager = class {
  /**
   * コンストラクタ
   */
  constructor(clippingContextFactory) {
    this._renderTextureCount = 0;
    this._clippingMaskBufferSize = 256;
    this._clippingContextListForMask = new Array();
    this._clippingContextListForDraw = new Array();
    this._clippingContextListForOffscreen = new Array();
    this._tmpBoundsOnModel = new csmRect();
    this._tmpMatrix = new CubismMatrix44();
    this._tmpMatrixForMask = new CubismMatrix44();
    this._tmpMatrixForDraw = new CubismMatrix44();
    this._clearedMaskBufferFlags = new Array();
    this._clippingContexttConstructor = clippingContextFactory;
    this._channelColors = [
      new CubismTextureColor(1, 0, 0, 0),
      new CubismTextureColor(0, 1, 0, 0),
      new CubismTextureColor(0, 0, 1, 0),
      new CubismTextureColor(0, 0, 0, 1)
    ];
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (let i = 0; i < this._clippingContextListForMask.length; i++) {
      if (this._clippingContextListForMask[i]) {
        this._clippingContextListForMask[i].release();
        this._clippingContextListForMask[i] = void 0;
      }
      this._clippingContextListForMask[i] = null;
    }
    this._clippingContextListForMask = null;
    for (let i = 0; i < this._clippingContextListForDraw.length; i++) {
      this._clippingContextListForDraw[i] = null;
    }
    this._clippingContextListForDraw = null;
    for (let i = 0; i < this._channelColors.length; i++) {
      this._channelColors[i] = null;
    }
    this._channelColors = null;
    if (this._clearedMaskBufferFlags != null) {
      this._clearedMaskBufferFlags.length = 0;
    }
    this._clearedMaskBufferFlags = null;
  }
  /**
   * マネージャの初期化処理
   * クリッピングマスクを使う描画オブジェクトの登録を行う
   * @param model モデルのインスタンス
   * @param renderTextureCount バッファの生成数
   */
  initializeForDrawable(model, renderTextureCount) {
    if (renderTextureCount % 1 != 0) {
      CubismLogWarning(
        "The number of render textures must be specified as an integer. The decimal point is rounded down and corrected to an integer."
      );
      renderTextureCount = ~~renderTextureCount;
    }
    if (renderTextureCount < 1) {
      CubismLogWarning(
        "The number of render textures must be an integer greater than or equal to 1. Set the number of render textures to 1."
      );
    }
    this._renderTextureCount = renderTextureCount < 1 ? 1 : renderTextureCount;
    this._clearedMaskBufferFlags = new Array(this._renderTextureCount);
    this._clippingContextListForDraw.length = model.getDrawableCount();
    for (let i = 0; i < model.getDrawableCount(); i++) {
      if (model.getDrawableMaskCounts()[i] <= 0) {
        this._clippingContextListForDraw[i] = null;
        continue;
      }
      let clippingContext = this.findSameClip(
        model.getDrawableMasks()[i],
        model.getDrawableMaskCounts()[i]
      );
      if (clippingContext == null) {
        clippingContext = new this._clippingContexttConstructor(
          this,
          model.getDrawableMasks()[i],
          model.getDrawableMaskCounts()[i]
        );
        this._clippingContextListForMask.push(clippingContext);
      }
      clippingContext.addClippedDrawable(i);
      this._clippingContextListForDraw[i] = clippingContext;
    }
  }
  /**
   * オフスクリーン用の初期化処理
   *
   * @param model モデルのインスタンス
   * @param maskBufferCount オフスクリーン用のマスクバッファの数
   */
  initializeForOffscreen(model, maskBufferCount) {
    this._renderTextureCount = maskBufferCount;
    this._clearedMaskBufferFlags.length = this._renderTextureCount;
    for (let i = 0; i < this._renderTextureCount; ++i) {
      this._clearedMaskBufferFlags[i] = false;
    }
    this._clippingContextListForOffscreen.length = model.getOffscreenCount();
    for (let i = 0; i < model.getOffscreenCount(); ++i) {
      if (model.getOffscreenMaskCounts()[i] <= 0) {
        this._clippingContextListForOffscreen.push(null);
        continue;
      }
      let cc = this.findSameClip(
        model.getOffscreenMasks()[i],
        model.getOffscreenMaskCounts()[i]
      );
      if (cc == null) {
        cc = new this._clippingContexttConstructor(
          this,
          model.getOffscreenMasks()[i],
          model.getOffscreenMaskCounts()[i]
        );
        this._clippingContextListForMask.push(cc);
      }
      cc.addClippedOffscreen(i);
      this._clippingContextListForOffscreen[i] = cc;
    }
  }
  /**
   * 既にマスクを作っているかを確認
   * 作っている様であれば該当するクリッピングマスクのインスタンスを返す
   * 作っていなければNULLを返す
   * @param drawableMasks 描画オブジェクトをマスクする描画オブジェクトのリスト
   * @param drawableMaskCounts 描画オブジェクトをマスクする描画オブジェクトの数
   * @return 該当するクリッピングマスクが存在すればインスタンスを返し、なければNULLを返す
   */
  findSameClip(drawableMasks, drawableMaskCounts) {
    for (let i = 0; i < this._clippingContextListForMask.length; i++) {
      const clippingContext = this._clippingContextListForMask[i];
      const count = clippingContext._clippingIdCount;
      if (count != drawableMaskCounts) {
        continue;
      }
      let sameCount = 0;
      for (let j = 0; j < count; j++) {
        const clipId = clippingContext._clippingIdList[j];
        for (let k = 0; k < count; k++) {
          if (drawableMasks[k] == clipId) {
            sameCount++;
            break;
          }
        }
      }
      if (sameCount == count) {
        return clippingContext;
      }
    }
    return null;
  }
  /**
   * 高精細マスク処理用の行列を計算する
   * @param model モデルのインスタンス
   * @param isRightHanded 処理が右手系であるか
   */
  setupMatrixForHighPrecision(model, isRightHanded) {
    let usingClipCount = 0;
    for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
      const cc = this._clippingContextListForMask[clipIndex];
      this.calcClippedDrawableTotalBounds(model, cc);
      if (cc._isUsing) {
        usingClipCount++;
      }
    }
    if (usingClipCount > 0) {
      this.setupLayoutBounds(0);
      if (this._clearedMaskBufferFlags.length != this._renderTextureCount) {
        this._clearedMaskBufferFlags.length = this._renderTextureCount;
        for (let i = 0; i < this._renderTextureCount; i++) {
          this._clearedMaskBufferFlags[i] = false;
        }
      } else {
        for (let i = 0; i < this._renderTextureCount; i++) {
          this._clearedMaskBufferFlags[i] = false;
        }
      }
      for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
        const clipContext = this._clippingContextListForMask[clipIndex];
        const allClippedDrawRect = clipContext._allClippedDrawRect;
        const layoutBoundsOnTex01 = clipContext._layoutBounds;
        const margin = 0.05;
        let scaleX = 0;
        let scaleY = 0;
        const ppu = model.getPixelsPerUnit();
        const maskPixelSize = clipContext.getClippingManager().getClippingMaskBufferSize();
        const physicalMaskWidth = layoutBoundsOnTex01.width * maskPixelSize;
        const physicalMaskHeight = layoutBoundsOnTex01.height * maskPixelSize;
        this._tmpBoundsOnModel.setRect(allClippedDrawRect);
        if (this._tmpBoundsOnModel.width * ppu > physicalMaskWidth) {
          this._tmpBoundsOnModel.expand(allClippedDrawRect.width * margin, 0);
          scaleX = layoutBoundsOnTex01.width / this._tmpBoundsOnModel.width;
        } else {
          scaleX = ppu / physicalMaskWidth;
        }
        if (this._tmpBoundsOnModel.height * ppu > physicalMaskHeight) {
          this._tmpBoundsOnModel.expand(
            0,
            allClippedDrawRect.height * margin
          );
          scaleY = layoutBoundsOnTex01.height / this._tmpBoundsOnModel.height;
        } else {
          scaleY = ppu / physicalMaskHeight;
        }
        this.createMatrixForMask(
          isRightHanded,
          layoutBoundsOnTex01,
          scaleX,
          scaleY
        );
        clipContext._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray());
        clipContext._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      }
    }
  }
  /**
   * オフスクリーンの高精細マスク処理用の行列を計算する
   *
   * @param model モデルのインスタンス
   * @param isRightHanded 処理が右手系であるか
   * @param mvp モデルビュー投影行列
   */
  setupMatrixForOffscreenHighPrecision(model, isRightHanded, mvp) {
    let usingClipCount = 0;
    for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
      const cc = this._clippingContextListForMask[clipIndex];
      this.calcClippedOffscreenTotalBounds(model, cc);
      if (cc._isUsing) {
        usingClipCount++;
      }
    }
    if (usingClipCount <= 0) {
      return;
    }
    this.setupLayoutBounds(0);
    if (this._clearedMaskBufferFlags.length != this._renderTextureCount) {
      this._clearedMaskBufferFlags.length = this._renderTextureCount;
      for (let i = 0; i < this._renderTextureCount; ++i) {
        this._clearedMaskBufferFlags[i] = false;
      }
    } else {
      for (let i = 0; i < this._renderTextureCount; ++i) {
        this._clearedMaskBufferFlags[i] = false;
      }
    }
    for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
      const clipContext = this._clippingContextListForMask[clipIndex];
      const allClippedDrawRect = clipContext._allClippedDrawRect;
      const layoutBoundsOnTex01 = clipContext._layoutBounds;
      const margin = 0.05;
      let scaleX = 0;
      let scaleY = 0;
      const ppu = model.getPixelsPerUnit();
      const maskPixel = clipContext.getClippingManager().getClippingMaskBufferSize();
      const physicalMaskWidth = layoutBoundsOnTex01.width * maskPixel;
      const physicalMaskHeight = layoutBoundsOnTex01.height * maskPixel;
      this._tmpBoundsOnModel.setRect(allClippedDrawRect);
      if (this._tmpBoundsOnModel.width * ppu > physicalMaskWidth) {
        this._tmpBoundsOnModel.expand(allClippedDrawRect.width * margin, 0);
        scaleX = layoutBoundsOnTex01.width / this._tmpBoundsOnModel.width;
      } else {
        scaleX = ppu / physicalMaskWidth;
      }
      if (this._tmpBoundsOnModel.height * ppu > physicalMaskHeight) {
        this._tmpBoundsOnModel.expand(0, allClippedDrawRect.height * margin);
        scaleY = layoutBoundsOnTex01.height / this._tmpBoundsOnModel.height;
      } else {
        scaleY = ppu / physicalMaskHeight;
      }
      this.createMatrixForMask(
        isRightHanded,
        layoutBoundsOnTex01,
        scaleX,
        scaleY
      );
      clipContext._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray());
      clipContext._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      const invertMvp = mvp.getInvert();
      clipContext._matrixForDraw.multiplyByMatrix(invertMvp);
    }
  }
  /**
   * マスクを使う描画オブジェクトの全体の矩形を計算する。
   *
   * @param model モデルのインスタンス
   * @param clippingContext クリッピングコンテキスト
   */
  calcClippedOffscreenTotalBounds(model, clippingContext) {
    let clippedDrawTotalMinX = Number.MAX_VALUE, clippedDrawTotalMinY = Number.MAX_VALUE;
    let clippedDrawTotalMaxX = -Number.MAX_VALUE, clippedDrawTotalMaxY = -Number.MAX_VALUE;
    const clippedOffscreenCount = clippingContext._clippedOffscreenIndexList.length;
    const clippedOffscreenChildDrawableIndexList = new Array();
    for (let clippedOffscreenIndex = 0; clippedOffscreenIndex < clippedOffscreenCount; clippedOffscreenIndex++) {
      const offscreenIndex = clippingContext._clippedOffscreenIndexList[clippedOffscreenIndex];
      this.getOffscreenChildDrawableIndexList(
        model,
        offscreenIndex,
        clippedOffscreenChildDrawableIndexList
      );
    }
    const childDrawableCount = clippedOffscreenChildDrawableIndexList.length;
    for (let childDrawableIndex = 0; childDrawableIndex < childDrawableCount; childDrawableIndex++) {
      const drawableVertexCount = model.getDrawableVertexCount(
        clippedOffscreenChildDrawableIndexList[childDrawableIndex]
      );
      const drawableVertexes = model.getDrawableVertices(
        clippedOffscreenChildDrawableIndexList[childDrawableIndex]
      );
      let minX = Number.MAX_VALUE, minY = Number.MAX_VALUE;
      let maxX = -Number.MAX_VALUE, maxY = -Number.MAX_VALUE;
      const loop = drawableVertexCount * Constant.vertexStep;
      for (let pi = Constant.vertexOffset; pi < loop; pi += Constant.vertexStep) {
        const x = drawableVertexes[pi];
        const y = drawableVertexes[pi + 1];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      if (minX == Number.MAX_VALUE) continue;
      if (minX < clippedDrawTotalMinX) clippedDrawTotalMinX = minX;
      if (minY < clippedDrawTotalMinY) clippedDrawTotalMinY = minY;
      if (maxX > clippedDrawTotalMaxX) clippedDrawTotalMaxX = maxX;
      if (maxY > clippedDrawTotalMaxY) clippedDrawTotalMaxY = maxY;
    }
    if (clippedDrawTotalMinX == Number.MAX_VALUE) {
      clippingContext._allClippedDrawRect.x = 0;
      clippingContext._allClippedDrawRect.y = 0;
      clippingContext._allClippedDrawRect.width = 0;
      clippingContext._allClippedDrawRect.height = 0;
      clippingContext._isUsing = false;
    } else {
      clippingContext._isUsing = true;
      const w2 = clippedDrawTotalMaxX - clippedDrawTotalMinX;
      const h = clippedDrawTotalMaxY - clippedDrawTotalMinY;
      clippingContext._allClippedDrawRect.x = clippedDrawTotalMinX;
      clippingContext._allClippedDrawRect.y = clippedDrawTotalMinY;
      clippingContext._allClippedDrawRect.width = w2;
      clippingContext._allClippedDrawRect.height = h;
    }
  }
  /**
   * マスクを使う描画オブジェクトの全体の矩形を計算する。
   *
   * @param model モデルのインスタンス
   * @param offscreenIndex オフスクリーンのインデックス
   * @param childDrawableIndexList オフスクリーンの子Drawableのインデックスリスト
   */
  getOffscreenChildDrawableIndexList(model, offscreenIndex, childDrawableIndexList) {
    const ownerIndex = model.getOffscreenOwnerIndices()[offscreenIndex];
    this.getPartChildDrawableIndexList(
      model,
      ownerIndex,
      childDrawableIndexList
    );
  }
  /**
   * パーツの子Drawableのインデックスリストを取得する。
   *
   * @param model モデルのインスタンス
   * @param partIndex パーツのインデックス
   * @param childDrawableIndexList パーツの子Drawableのインデックスリスト
   */
  getPartChildDrawableIndexList(model, partIndex, childDrawableIndexList) {
    const childDrawObjects = model.getPartsHierarchy()[partIndex].childDrawObjects;
    childDrawableIndexList.push(...childDrawObjects.drawableIndices);
    for (let i = 0; i < childDrawObjects.offscreenIndices.length; ++i) {
      this.getOffscreenChildDrawableIndexList(
        model,
        childDrawObjects.offscreenIndices[i],
        childDrawableIndexList
      );
    }
  }
  /**
   * マスク作成・描画用の行列を作成する。
   * @param isRightHanded 座標を右手系として扱うかを指定
   * @param layoutBoundsOnTex01 マスクを収める領域
   * @param scaleX 描画オブジェクトの伸縮率
   * @param scaleY 描画オブジェクトの伸縮率
   */
  createMatrixForMask(isRightHanded, layoutBoundsOnTex01, scaleX, scaleY) {
    this._tmpMatrix.loadIdentity();
    {
      this._tmpMatrix.translateRelative(-1, -1);
      this._tmpMatrix.scaleRelative(2, 2);
    }
    {
      this._tmpMatrix.translateRelative(
        layoutBoundsOnTex01.x,
        layoutBoundsOnTex01.y
      );
      this._tmpMatrix.scaleRelative(scaleX, scaleY);
      this._tmpMatrix.translateRelative(
        -this._tmpBoundsOnModel.x,
        -this._tmpBoundsOnModel.y
      );
    }
    this._tmpMatrixForMask.setMatrix(this._tmpMatrix.getArray());
    this._tmpMatrix.loadIdentity();
    {
      this._tmpMatrix.translateRelative(
        layoutBoundsOnTex01.x,
        layoutBoundsOnTex01.y * (isRightHanded ? -1 : 1)
      );
      this._tmpMatrix.scaleRelative(
        scaleX,
        scaleY * (isRightHanded ? -1 : 1)
      );
      this._tmpMatrix.translateRelative(
        -this._tmpBoundsOnModel.x,
        -this._tmpBoundsOnModel.y
      );
    }
    this._tmpMatrixForDraw.setMatrix(this._tmpMatrix.getArray());
  }
  /**
   * クリッピングコンテキストを配置するレイアウト
   * 指定された数のレンダーテクスチャを極力いっぱいに使ってマスクをレイアウトする
   * マスクグループの数が4以下ならRGBA各チャンネルに一つずつマスクを配置し、5以上6以下ならRGBAを2,2,1,1と配置する。
   *
   * @param usingClipCount 配置するクリッピングコンテキストの数
   */
  setupLayoutBounds(usingClipCount) {
    const useClippingMaskMaxCount = this._renderTextureCount <= 1 ? ClippingMaskMaxCountOnDefault : ClippingMaskMaxCountOnMultiRenderTexture * this._renderTextureCount;
    if (usingClipCount <= 0 || usingClipCount > useClippingMaskMaxCount) {
      if (usingClipCount > useClippingMaskMaxCount) {
        CubismLogError(
          "not supported mask count : {0}\n[Details] render texture count : {1}, mask count : {2}",
          usingClipCount - useClippingMaskMaxCount,
          this._renderTextureCount,
          usingClipCount
        );
      }
      for (let index = 0; index < this._clippingContextListForMask.length; index++) {
        const clipContext = this._clippingContextListForMask[index];
        clipContext._layoutChannelIndex = 0;
        clipContext._layoutBounds.x = 0;
        clipContext._layoutBounds.y = 0;
        clipContext._layoutBounds.width = 1;
        clipContext._layoutBounds.height = 1;
        clipContext._bufferIndex = 0;
      }
      return;
    }
    const layoutCountMaxValue = this._renderTextureCount <= 1 ? 9 : 8;
    let countPerSheetDiv = usingClipCount / this._renderTextureCount;
    const reduceLayoutTextureCount = usingClipCount % this._renderTextureCount;
    countPerSheetDiv = Math.ceil(countPerSheetDiv);
    let divCount = countPerSheetDiv / ColorChannelCount;
    const modCount = countPerSheetDiv % ColorChannelCount;
    divCount = ~~divCount;
    let curClipIndex = 0;
    for (let renderTextureIndex = 0; renderTextureIndex < this._renderTextureCount; renderTextureIndex++) {
      for (let channelIndex = 0; channelIndex < ColorChannelCount; channelIndex++) {
        let layoutCount = divCount + (channelIndex < modCount ? 1 : 0);
        const checkChannelIndex = modCount + (divCount < 1 ? -1 : 0);
        if (channelIndex == checkChannelIndex && reduceLayoutTextureCount > 0) {
          layoutCount -= !(renderTextureIndex < reduceLayoutTextureCount) ? 1 : 0;
        }
        if (layoutCount == 0) {
        } else if (layoutCount == 1) {
          const clipContext = this._clippingContextListForMask[curClipIndex++];
          clipContext._layoutChannelIndex = channelIndex;
          clipContext._layoutBounds.x = 0;
          clipContext._layoutBounds.y = 0;
          clipContext._layoutBounds.width = 1;
          clipContext._layoutBounds.height = 1;
          clipContext._bufferIndex = renderTextureIndex;
        } else if (layoutCount == 2) {
          for (let i = 0; i < layoutCount; i++) {
            let xpos = i % 2;
            xpos = ~~xpos;
            const cc = this._clippingContextListForMask[curClipIndex++];
            cc._layoutChannelIndex = channelIndex;
            cc._layoutBounds.x = xpos * 0.5;
            cc._layoutBounds.y = 0;
            cc._layoutBounds.width = 0.5;
            cc._layoutBounds.height = 1;
            cc._bufferIndex = renderTextureIndex;
          }
        } else if (layoutCount <= 4) {
          for (let i = 0; i < layoutCount; i++) {
            let xpos = i % 2;
            let ypos = i / 2;
            xpos = ~~xpos;
            ypos = ~~ypos;
            const cc = this._clippingContextListForMask[curClipIndex++];
            cc._layoutChannelIndex = channelIndex;
            cc._layoutBounds.x = xpos * 0.5;
            cc._layoutBounds.y = ypos * 0.5;
            cc._layoutBounds.width = 0.5;
            cc._layoutBounds.height = 0.5;
            cc._bufferIndex = renderTextureIndex;
          }
        } else if (layoutCount <= layoutCountMaxValue) {
          for (let i = 0; i < layoutCount; i++) {
            let xpos = i % 3;
            let ypos = i / 3;
            xpos = ~~xpos;
            ypos = ~~ypos;
            const cc = this._clippingContextListForMask[curClipIndex++];
            cc._layoutChannelIndex = channelIndex;
            cc._layoutBounds.x = xpos / 3;
            cc._layoutBounds.y = ypos / 3;
            cc._layoutBounds.width = 1 / 3;
            cc._layoutBounds.height = 1 / 3;
            cc._bufferIndex = renderTextureIndex;
          }
        } else {
          CubismLogError(
            "not supported mask count : {0}\n[Details] render texture count : {1}, mask count : {2}",
            usingClipCount - useClippingMaskMaxCount,
            this._renderTextureCount,
            usingClipCount
          );
          for (let index = 0; index < layoutCount; index++) {
            const cc = this._clippingContextListForMask[curClipIndex++];
            cc._layoutChannelIndex = 0;
            cc._layoutBounds.x = 0;
            cc._layoutBounds.y = 0;
            cc._layoutBounds.width = 1;
            cc._layoutBounds.height = 1;
            cc._bufferIndex = 0;
          }
        }
      }
    }
  }
  /**
   * マスクされる描画オブジェクト群全体を囲む矩形（モデル座標系）を計算する
   * @param model モデルのインスタンス
   * @param clippingContext クリッピングマスクのコンテキスト
   */
  calcClippedDrawableTotalBounds(model, clippingContext) {
    let clippedDrawTotalMinX = Number.MAX_VALUE;
    let clippedDrawTotalMinY = Number.MAX_VALUE;
    let clippedDrawTotalMaxX = Number.MIN_VALUE;
    let clippedDrawTotalMaxY = Number.MIN_VALUE;
    const clippedDrawCount = clippingContext._clippedDrawableIndexList.length;
    for (let clippedDrawableIndex = 0; clippedDrawableIndex < clippedDrawCount; clippedDrawableIndex++) {
      const drawableIndex = clippingContext._clippedDrawableIndexList[clippedDrawableIndex];
      const drawableVertexCount = model.getDrawableVertexCount(drawableIndex);
      const drawableVertexes = model.getDrawableVertices(drawableIndex);
      let minX = Number.MAX_VALUE;
      let minY = Number.MAX_VALUE;
      let maxX = -Number.MAX_VALUE;
      let maxY = -Number.MAX_VALUE;
      const loop = drawableVertexCount * Constant.vertexStep;
      for (let pi = Constant.vertexOffset; pi < loop; pi += Constant.vertexStep) {
        const x = drawableVertexes[pi];
        const y = drawableVertexes[pi + 1];
        if (x < minX) {
          minX = x;
        }
        if (x > maxX) {
          maxX = x;
        }
        if (y < minY) {
          minY = y;
        }
        if (y > maxY) {
          maxY = y;
        }
      }
      if (minX == Number.MAX_VALUE) {
        continue;
      }
      if (minX < clippedDrawTotalMinX) {
        clippedDrawTotalMinX = minX;
      }
      if (minY < clippedDrawTotalMinY) {
        clippedDrawTotalMinY = minY;
      }
      if (maxX > clippedDrawTotalMaxX) {
        clippedDrawTotalMaxX = maxX;
      }
      if (maxY > clippedDrawTotalMaxY) {
        clippedDrawTotalMaxY = maxY;
      }
      if (clippedDrawTotalMinX == Number.MAX_VALUE) {
        clippingContext._allClippedDrawRect.x = 0;
        clippingContext._allClippedDrawRect.y = 0;
        clippingContext._allClippedDrawRect.width = 0;
        clippingContext._allClippedDrawRect.height = 0;
        clippingContext._isUsing = false;
      } else {
        clippingContext._isUsing = true;
        const w2 = clippedDrawTotalMaxX - clippedDrawTotalMinX;
        const h = clippedDrawTotalMaxY - clippedDrawTotalMinY;
        clippingContext._allClippedDrawRect.x = clippedDrawTotalMinX;
        clippingContext._allClippedDrawRect.y = clippedDrawTotalMinY;
        clippingContext._allClippedDrawRect.width = w2;
        clippingContext._allClippedDrawRect.height = h;
      }
    }
  }
  /**
   * 画面描画に使用するクリッピングマスクのリストを取得する
   * @return 画面描画に使用するクリッピングマスクのリスト
   */
  getClippingContextListForDraw() {
    return this._clippingContextListForDraw;
  }
  getClippingContextListForOffscreen() {
    return this._clippingContextListForOffscreen;
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._clippingMaskBufferSize;
  }
  /**
   * このバッファのレンダーテクスチャの枚数を取得する
   * @return このバッファのレンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._renderTextureCount;
  }
  /**
   * カラーチャンネル（RGBA）のフラグを取得する
   * @param channelNo カラーチャンネル（RGBA）の番号（0:R, 1:G, 2:B, 3:A）
   */
  getChannelFlagAsColor(channelNo) {
    return this._channelColors[channelNo];
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(size) {
    this._clippingMaskBufferSize = size;
  }
};

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismrendertarget_webgl.ts
var CubismRenderTarget_WebGL = class {
  /**
   * WebGL2RenderingContext.blitFramebuffer() でバッファのコピーを行う。
   *
   * @param src コピー元のオフスクリーンサーフェス
   * @param dst コピー先のオフスクリーンサーフェス
   */
  static copyBuffer(gl2, src, dst) {
    if (src == null || dst == null) {
      return;
    }
    if (!(gl2 instanceof WebGL2RenderingContext)) {
      throw new Error("WebGL2RenderingContext is required for buffer copy.");
    }
    const previousFramebuffer = gl2.getParameter(
      gl2.FRAMEBUFFER_BINDING
    );
    gl2.bindFramebuffer(gl2.READ_FRAMEBUFFER, src.getRenderTexture());
    gl2.bindFramebuffer(gl2.DRAW_FRAMEBUFFER, dst.getRenderTexture());
    gl2.blitFramebuffer(
      0,
      0,
      src.getBufferWidth(),
      src.getBufferHeight(),
      0,
      0,
      dst.getBufferWidth(),
      dst.getBufferHeight(),
      gl2.COLOR_BUFFER_BIT,
      gl2.NEAREST
    );
    gl2.bindFramebuffer(gl2.FRAMEBUFFER, previousFramebuffer);
  }
  /**
   * 描画を開始する。
   *
   * @param restoreFbo EndDraw時に復元するFBOを指定する。nullを指定すると、beginDraw時に現在のFBOを記憶しておく。
   */
  beginDraw(restoreFbo = null) {
    if (this._renderTexture == null) {
      console.error("_renderTexture is null");
      return;
    }
    if (restoreFbo == null) {
      this._oldFbo = this._gl.getParameter(this._gl.FRAMEBUFFER_BINDING);
    } else {
      this._oldFbo = restoreFbo;
    }
    this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, this._renderTexture);
  }
  /**
   * 描画を終了し、バックバッファのサーフェイスを復元する。
   */
  endDraw() {
    this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, this._oldFbo);
  }
  /**
   * バインドされているカラーバッファのクリアを行う。
   *
   * @param r 赤の成分 (0.0 - 1.0)
   * @param g 緑の成分 (0.0 - 1.0)
   * @param b 青の成分 (0.0 - 1.0)
   * @param a アルファの成分 (0.0 - 1.0)
   */
  clear(r, g, b, a) {
    this._gl.clearColor(r, g, b, a);
    this._gl.clear(this._gl.COLOR_BUFFER_BIT);
  }
  /**
   * オフスクリーンサーフェスを作成する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   *          NOTE: Cubism 5.3以降のモデルが使用される場合はWebGL2RenderingContextを使用すること。
   * @param displayBufferWidth オフスクリーンサーフェスの幅
   * @param displayBufferHeight オフスクリーンサーフェスの高さ
   * @param previousFramebuffer 前のフレームバッファ
   *
   * @return 成功した場合はtrue、失敗した場合はfalse
   */
  createRenderTarget(gl2, displayBufferWidth, displayBufferHeight, previousFramebuffer) {
    this.destroyRenderTarget();
    this._colorBuffer = gl2.createTexture();
    gl2.bindTexture(gl2.TEXTURE_2D, this._colorBuffer);
    gl2.texImage2D(
      gl2.TEXTURE_2D,
      0,
      gl2.RGBA,
      displayBufferWidth,
      displayBufferHeight,
      0,
      gl2.RGBA,
      gl2.UNSIGNED_BYTE,
      null
    );
    gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_WRAP_S, gl2.CLAMP_TO_EDGE);
    gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_WRAP_T, gl2.CLAMP_TO_EDGE);
    gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_MIN_FILTER, gl2.LINEAR);
    gl2.texParameteri(gl2.TEXTURE_2D, gl2.TEXTURE_MAG_FILTER, gl2.LINEAR);
    gl2.bindTexture(gl2.TEXTURE_2D, null);
    const ret = gl2.createFramebuffer();
    if (ret == null) {
      CubismLogError("Failed to create framebuffer");
      return false;
    }
    gl2.bindFramebuffer(gl2.FRAMEBUFFER, ret);
    gl2.framebufferTexture2D(
      gl2.FRAMEBUFFER,
      gl2.COLOR_ATTACHMENT0,
      gl2.TEXTURE_2D,
      this._colorBuffer,
      0
    );
    const status = gl2.checkFramebufferStatus(gl2.FRAMEBUFFER);
    if (status !== gl2.FRAMEBUFFER_COMPLETE) {
      CubismLogError("Framebuffer is not complete");
      gl2.bindFramebuffer(gl2.FRAMEBUFFER, previousFramebuffer);
      gl2.deleteFramebuffer(ret);
      this.destroyRenderTarget();
      return false;
    }
    this._renderTexture = ret;
    this._bufferWidth = displayBufferWidth;
    this._bufferHeight = displayBufferHeight;
    this._gl = gl2;
    return true;
  }
  /**
   * レンダーターゲットを破棄する。
   */
  destroyRenderTarget() {
    if (this._colorBuffer) {
      this._gl.bindTexture(this._gl.TEXTURE_2D, null);
      this._gl.deleteTexture(this._colorBuffer);
      this._colorBuffer = null;
    }
    if (this._renderTexture) {
      this._gl.bindFramebuffer(this._gl.FRAMEBUFFER, null);
      this._gl.deleteFramebuffer(this._renderTexture);
      this._renderTexture = null;
    }
  }
  /**
   * WebGLのコンテキストを取得する。
   *
   * @return WebGLRenderingContextまたはWebGL2RenderingContext
   */
  getGL() {
    return this._gl;
  }
  /**
   * レンダーテクスチャを取得する。
   *
   * @return WebGLFramebuffer
   */
  getRenderTexture() {
    return this._renderTexture;
  }
  /**
   * カラーバッファを取得する。
   *
   * @return WebGLTexture
   */
  getColorBuffer() {
    return this._colorBuffer;
  }
  /**
   * カラーバッファの幅を取得する。
   *
   * @return カラーバッファの幅
   */
  getBufferWidth() {
    return this._bufferWidth;
  }
  /**
   * カラーバッファの高さを取得する。
   *
   * @return カラーバッファの高さ
   */
  getBufferHeight() {
    return this._bufferHeight;
  }
  /**
   * オフスクリーンサーフェスが有効かどうかを確認する。
   *
   * @return 有効な場合はtrue、無効な場合はfalse
   */
  isValid() {
    return this._renderTexture != null;
  }
  /**
   * 以前のフレームバッファを取得する。
   *
   * @return 以前のフレームバッファ
   */
  getOldFBO() {
    return this._oldFbo;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._gl = null;
    this._colorBuffer = null;
    this._renderTexture = null;
    this._bufferWidth = 0;
    this._bufferHeight = 0;
    this._oldFbo = null;
  }
  // 以前のフレームバッファ
};
var Live2DCubismFramework29;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismOffscreenSurface_WebGL = CubismRenderTarget_WebGL;
})(Live2DCubismFramework29 || (Live2DCubismFramework29 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismshader_webgl.ts
var VertShaderSrcPath = "vertshadersrc.vert";
var VertShaderSrcMaskedPath = "vertshadersrcmasked.vert";
var VertShaderSrcSetupMaskPath = "vertshadersrcsetupmask.vert";
var FragShaderSrcSetupMaskPath = "fragshadersrcsetupmask.frag";
var FragShaderSrcPremultipliedAlphaPath = "fragshadersrcpremultipliedalpha.frag";
var FragShaderSrcMaskPremultipliedAlphaPath = "fragshadersrcmaskpremultipliedalpha.frag";
var FragShaderSrcMaskInvertedPremultipliedAlphaPath = "fragshadersrcmaskinvertedpremultipliedalpha.frag";
var VertShaderSrcCopyPath = "vertshadersrccopy.vert";
var FragShaderSrcCopyPath = "fragshadersrccopy.frag";
var FragShaderSrcColorBlendPath = "fragshadersrccolorblend.frag";
var FragShaderSrcAlphaBlendPath = "fragshadersrcalphablend.frag";
var VertShaderSrcBlendPath = "vertshadersrcblend.vert";
var FragShaderSrcBlendPath = "fragshadersrcpremultipliedalphablend.frag";
var ColorBlendPrefix = "ColorBlend_";
var AlphaBlendPrefix = "AlphaBlend_";
var s_instance;
var s_renderTargetVertexArray = new Float32Array([
  -1,
  -1,
  1,
  -1,
  -1,
  1,
  1,
  1
]);
var s_renderTargetUvArray = new Float32Array([
  0,
  0,
  1,
  0,
  0,
  1,
  1,
  1
]);
var s_renderTargetReverseUvArray = new Float32Array([
  0,
  1,
  1,
  1,
  0,
  0,
  1,
  0
]);
var CubismShader_WebGL = class {
  /**
   * 非同期でシェーダーをパスから読み込む
   *
   * @param url シェーダーのURL
   *
   * @return シェーダーのソースコード
   */
  async loadShader(url) {
    const response = await fetch(url);
    return await response.text();
  }
  /**
   * ブレンドモード用のシェーダーを読み込む
   */
  async loadShaders() {
    const shaderDir = this._shaderPath ?? this._defaultShaderPath;
    const shaderFiles = [
      { path: shaderDir + VertShaderSrcPath, prop: "_vertShaderSrc" },
      {
        path: shaderDir + VertShaderSrcMaskedPath,
        prop: "_vertShaderSrcMasked"
      },
      {
        path: shaderDir + VertShaderSrcSetupMaskPath,
        prop: "_vertShaderSrcSetupMask"
      },
      {
        path: shaderDir + FragShaderSrcSetupMaskPath,
        prop: "_fragShaderSrcSetupMask"
      },
      {
        path: shaderDir + FragShaderSrcPremultipliedAlphaPath,
        prop: "_fragShaderSrcPremultipliedAlpha"
      },
      {
        path: shaderDir + FragShaderSrcMaskPremultipliedAlphaPath,
        prop: "_fragShaderSrcMaskPremultipliedAlpha"
      },
      {
        path: shaderDir + FragShaderSrcMaskInvertedPremultipliedAlphaPath,
        prop: "_fragShaderSrcMaskInvertedPremultipliedAlpha"
      },
      { path: shaderDir + VertShaderSrcCopyPath, prop: "_vertShaderSrcCopy" },
      { path: shaderDir + FragShaderSrcCopyPath, prop: "_fragShaderSrcCopy" },
      {
        path: shaderDir + FragShaderSrcColorBlendPath,
        prop: "_fragShaderSrcColorBlend"
      },
      {
        path: shaderDir + FragShaderSrcAlphaBlendPath,
        prop: "_fragShaderSrcAlphaBlend"
      },
      { path: shaderDir + VertShaderSrcBlendPath, prop: "_vertShaderSrcBlend" },
      { path: shaderDir + FragShaderSrcBlendPath, prop: "_fragShaderSrcBlend" }
    ];
    const results = await Promise.all(
      shaderFiles.map(
        (file) => this.loadShader(file.path).then((data) => ({ prop: file.prop, data })).catch((error) => {
          console.error(`Error loading ${file.path} shader:`, error);
          return { prop: file.prop, data: "" };
        })
      )
    );
    results.forEach((result) => {
      this[result.prop] = result.data;
    });
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._shaderSets = new Array();
    this._isShaderLoading = false;
    this._isShaderLoaded = false;
    this._colorBlendMap = /* @__PURE__ */ new Map();
    this._colorBlendValues = new Array();
    const colorBlendKeys = Object.keys(CubismColorBlend);
    const colorBlendRawValues = Object.keys(CubismColorBlend).map(
      (k) => CubismColorBlend[k]
    );
    for (let i = 0; i < colorBlendKeys.length; i++) {
      const colorBlendKey = colorBlendKeys[i];
      if (colorBlendKey.includes(ColorBlendPrefix)) {
        const blendModeName = colorBlendKey.slice(ColorBlendPrefix.length);
        const colorBlendNumber = parseInt(colorBlendRawValues[i].toString());
        this._colorBlendMap.set(colorBlendNumber, blendModeName);
        this._colorBlendValues.push(colorBlendNumber);
      }
    }
    this._alphaBlendMap = /* @__PURE__ */ new Map();
    this._alphaBlendValues = new Array();
    const alphaBlendKeys = Object.keys(CubismAlphaBlend);
    const alphaBlendRawValues = Object.keys(CubismAlphaBlend).map(
      (k) => CubismAlphaBlend[k]
    );
    for (let i = 0; i < alphaBlendKeys.length; i++) {
      const alphaBlendKey = alphaBlendKeys[i];
      if (alphaBlendKey.includes(AlphaBlendPrefix)) {
        const blendModeName = alphaBlendKey.slice(AlphaBlendPrefix.length);
        const alphaBlendNumber = parseInt(alphaBlendRawValues[i].toString());
        this._alphaBlendMap.set(alphaBlendNumber, blendModeName);
        this._alphaBlendValues.push(alphaBlendNumber);
      }
    }
    this._blendShaderSetMap = /* @__PURE__ */ new Map();
    this._shaderCount = 10 /* ShaderNames_ShaderCount */ + 1 + (this._colorBlendValues.length - 3) * (this._alphaBlendValues.length - 1) * 3;
    this._defaultShaderPath = "../../Framework/Shaders/WebGL/";
    this._shaderPath = this._defaultShaderPath;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    this.releaseShaderProgram();
  }
  /**
   * 描画用のシェーダプログラムの一連のセットアップを実行する
   *
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForDrawable(renderer, model, index) {
    if (!renderer.isPremultipliedAlpha()) {
      CubismLogError("NoPremultipliedAlpha is not allowed");
    }
    if (this._shaderSets.length == 0) {
      this.generateShaders();
    }
    if (this._isShaderLoaded == false) {
      CubismLogWarning("Shader program is not initialized.");
      return;
    }
    let srcColor;
    let dstColor;
    let srcAlpha;
    let dstAlpha;
    const masked = renderer.getClippingContextBufferForDrawable() != null;
    const invertedMask = model.getDrawableInvertedMaskBit(index);
    const offset = masked ? invertedMask ? 2 : 1 : 0;
    let shaderSet;
    let isUsingCompatible = true;
    if (model.isBlendModeEnabled()) {
      const colorBlendMode = model.getDrawableColorBlend(index);
      const alphaBlendMode = model.getDrawableAlphaBlend(index);
      if (colorBlendMode == -1 /* ColorBlend_None */ || alphaBlendMode == -1 /* AlphaBlend_None */ || colorBlendMode == CubismColorBlend.ColorBlend_Normal && alphaBlendMode == 0 /* AlphaBlend_Over */) {
        shaderSet = this._shaderSets[1 /* ShaderNames_NormalPremultipliedAlpha */ + offset];
        srcColor = this.gl.ONE;
        dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
        srcAlpha = this.gl.ONE;
        dstAlpha = this.gl.ONE_MINUS_SRC_ALPHA;
      } else {
        switch (colorBlendMode) {
          // Cubism 5.2以前のシェーダを使用する。
          case CubismColorBlend.ColorBlend_AddCompatible:
            shaderSet = this._shaderSets[4 /* ShaderNames_AddPremultipliedAlpha */ + offset];
            srcColor = this.gl.ONE;
            dstColor = this.gl.ONE;
            srcAlpha = this.gl.ZERO;
            dstAlpha = this.gl.ONE;
            break;
          // Cubism 5.2以前のシェーダを使用する。
          case CubismColorBlend.ColorBlend_MultiplyCompatible:
            shaderSet = this._shaderSets[7 /* ShaderNames_MultPremultipliedAlpha */ + offset];
            srcColor = this.gl.DST_COLOR;
            dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
            srcAlpha = this.gl.ZERO;
            dstAlpha = this.gl.ONE;
            break;
          // ブレンドモードの組み合わせでシェーダーを決定
          default:
            {
              const srcBuffer = renderer._currentOffscreen != null ? renderer._currentOffscreen : renderer.getModelRenderTarget(0);
              CubismRenderTarget_WebGL.copyBuffer(
                this.gl,
                srcBuffer,
                renderer.getModelRenderTarget(1)
              );
              const baseShaderSetIndex = this._blendShaderSetMap.get(
                this._colorBlendMap.get(colorBlendMode) + this._alphaBlendMap.get(alphaBlendMode)
              );
              shaderSet = this._shaderSets[baseShaderSetIndex + offset];
              srcColor = this.gl.ONE;
              dstColor = this.gl.ZERO;
              srcAlpha = this.gl.ONE;
              dstAlpha = this.gl.ZERO;
              isUsingCompatible = false;
            }
            break;
        }
      }
    } else {
      switch (model.getDrawableBlendMode(index)) {
        case 0 /* CubismBlendMode_Normal */:
        default:
          shaderSet = this._shaderSets[1 /* ShaderNames_NormalPremultipliedAlpha */ + offset];
          srcColor = this.gl.ONE;
          dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
          srcAlpha = this.gl.ONE;
          dstAlpha = this.gl.ONE_MINUS_SRC_ALPHA;
          break;
        case 1 /* CubismBlendMode_Additive */:
          shaderSet = this._shaderSets[4 /* ShaderNames_AddPremultipliedAlpha */ + offset];
          srcColor = this.gl.ONE;
          dstColor = this.gl.ONE;
          srcAlpha = this.gl.ZERO;
          dstAlpha = this.gl.ONE;
          break;
        case 2 /* CubismBlendMode_Multiplicative */:
          shaderSet = this._shaderSets[7 /* ShaderNames_MultPremultipliedAlpha */ + offset];
          srcColor = this.gl.DST_COLOR;
          dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
          srcAlpha = this.gl.ZERO;
          dstAlpha = this.gl.ONE;
          break;
      }
    }
    this.gl.useProgram(shaderSet.shaderProgram);
    if (renderer._bufferData.vertex == null) {
      renderer._bufferData.vertex = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.vertex);
    const vertexArray = model.getDrawableVertices(index);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, vertexArray, this.gl.DYNAMIC_DRAW);
    this.gl.enableVertexAttribArray(shaderSet.attributePositionLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributePositionLocation,
      2,
      this.gl.FLOAT,
      false,
      0,
      0
    );
    if (renderer._bufferData.uv == null) {
      renderer._bufferData.uv = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.uv);
    const uvArray = model.getDrawableVertexUvs(index);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, uvArray, this.gl.DYNAMIC_DRAW);
    this.gl.enableVertexAttribArray(shaderSet.attributeTexCoordLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      false,
      0,
      0
    );
    if (masked) {
      this.gl.activeTexture(this.gl.TEXTURE1);
      const tex = renderer.getDrawableMaskBuffer(
        renderer.getClippingContextBufferForDrawable()._bufferIndex
      ).getColorBuffer();
      this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
      this.gl.uniform1i(shaderSet.samplerTexture1Location, 1);
      this.gl.uniformMatrix4fv(
        shaderSet.uniformClipMatrixLocation,
        false,
        renderer.getClippingContextBufferForDrawable()._matrixForDraw.getArray()
      );
      const channelIndex = renderer.getClippingContextBufferForDrawable()._layoutChannelIndex;
      const colorChannel = renderer.getClippingContextBufferForDrawable().getClippingManager().getChannelFlagAsColor(channelIndex);
      this.gl.uniform4f(
        shaderSet.uniformChannelFlagLocation,
        colorChannel.r,
        colorChannel.g,
        colorChannel.b,
        colorChannel.a
      );
      if (model.isBlendModeEnabled()) {
        this.gl.uniform1f(
          shaderSet.uniformInvertMaskFlagLocation,
          invertedMask ? 1 : 0
        );
      }
    }
    const textureNo = model.getDrawableTextureIndex(index);
    const textureId = renderer.getBindedTextures().get(textureNo);
    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, textureId);
    this.gl.uniform1i(shaderSet.samplerTexture0Location, 0);
    const matrix4x4 = renderer.getMvpMatrix();
    this.gl.uniformMatrix4fv(
      shaderSet.uniformMatrixLocation,
      false,
      matrix4x4.getArray()
    );
    let baseColor = null;
    if (model.isBlendModeEnabled()) {
      const drawableOpacity = model.getDrawableOpacity(index);
      baseColor = new CubismTextureColor(
        drawableOpacity,
        drawableOpacity,
        drawableOpacity,
        drawableOpacity
      );
    } else {
      baseColor = renderer.getModelColorWithOpacity(
        model.getDrawableOpacity(index)
      );
    }
    const multiplyAndScreenColor = model.getOverrideMultiplyAndScreenColor();
    const multiplyColor = multiplyAndScreenColor.getDrawableMultiplyColor(index);
    const screenColor = multiplyAndScreenColor.getDrawableScreenColor(index);
    this.gl.uniform4f(
      shaderSet.uniformBaseColorLocation,
      baseColor.r,
      baseColor.g,
      baseColor.b,
      baseColor.a
    );
    this.gl.uniform4f(
      shaderSet.uniformMultiplyColorLocation,
      multiplyColor.r,
      multiplyColor.g,
      multiplyColor.b,
      multiplyColor.a
    );
    this.gl.uniform4f(
      shaderSet.uniformScreenColorLocation,
      screenColor.r,
      screenColor.g,
      screenColor.b,
      screenColor.a
    );
    if (model.isBlendModeEnabled()) {
      this.gl.activeTexture(this.gl.TEXTURE2);
      if (!isUsingCompatible) {
        const tex = renderer.getModelRenderTarget(1).getColorBuffer();
        this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
        this.gl.uniform1i(shaderSet.samplerFrameBufferTextureLocation, 2);
      }
    }
    if (renderer._bufferData.index == null) {
      renderer._bufferData.index = this.gl.createBuffer();
    }
    const indexArray = model.getDrawableVertexIndices(index);
    this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      renderer._bufferData.index
    );
    this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      indexArray,
      this.gl.DYNAMIC_DRAW
    );
    this.gl.blendFuncSeparate(srcColor, dstColor, srcAlpha, dstAlpha);
  }
  /**
   * オフスクリーン用のシェーダプログラムの一連のセットアップを実行する
   *
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param offscreen 描画対象のオフスクリーン
   */
  setupShaderProgramForOffscreen(renderer, model, offscreen) {
    if (!renderer.isPremultipliedAlpha()) {
      CubismLogError("NoPremultipliedAlpha is not allowed");
    }
    if (this._shaderSets.length == 0) {
      this.generateShaders();
    }
    if (this._isShaderLoaded == false) {
      CubismLogWarning("Shader program is not initialized.");
      return;
    }
    let srcColor;
    let dstColor;
    let srcAlpha;
    let dstAlpha;
    const offscreenIndex = offscreen.getOffscreenIndex();
    const masked = renderer.getClippingContextBufferForOffscreen() != null;
    const invertedMask = model.getOffscreenInvertedMask(offscreenIndex);
    const offset = masked ? invertedMask ? 2 : 1 : 0;
    let shaderSet;
    let isUsingCompatible = true;
    const colorBlendMode = model.getOffscreenColorBlend(offscreenIndex);
    const alphaBlendMode = model.getOffscreenAlphaBlend(offscreenIndex);
    if (colorBlendMode == -1 /* ColorBlend_None */ || alphaBlendMode == -1 /* AlphaBlend_None */ || colorBlendMode == CubismColorBlend.ColorBlend_Normal && alphaBlendMode == 0 /* AlphaBlend_Over */) {
      shaderSet = this._shaderSets[1 /* ShaderNames_NormalPremultipliedAlpha */ + offset];
      srcColor = this.gl.ONE;
      dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
      srcAlpha = this.gl.ONE;
      dstAlpha = this.gl.ONE_MINUS_SRC_ALPHA;
    } else {
      switch (colorBlendMode) {
        // Cubism 5.2以前のシェーダを使用する。
        case CubismColorBlend.ColorBlend_AddCompatible:
          shaderSet = this._shaderSets[4 /* ShaderNames_AddPremultipliedAlpha */ + offset];
          srcColor = this.gl.ONE;
          dstColor = this.gl.ONE;
          srcAlpha = this.gl.ZERO;
          dstAlpha = this.gl.ONE;
          break;
        case CubismColorBlend.ColorBlend_MultiplyCompatible:
          shaderSet = this._shaderSets[7 /* ShaderNames_MultPremultipliedAlpha */ + offset];
          srcColor = this.gl.DST_COLOR;
          dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
          srcAlpha = this.gl.ZERO;
          dstAlpha = this.gl.ONE;
          break;
        default:
          {
            const srcBuffer = offscreen.getOldOffscreen() != null ? offscreen.getOldOffscreen() : renderer.getModelRenderTarget(0);
            CubismRenderTarget_WebGL.copyBuffer(
              this.gl,
              srcBuffer,
              renderer.getModelRenderTarget(1)
            );
            const baseShaderSetIndex = this._blendShaderSetMap.get(
              this._colorBlendMap.get(colorBlendMode) + this._alphaBlendMap.get(alphaBlendMode)
            );
            shaderSet = this._shaderSets[baseShaderSetIndex + offset];
            srcColor = this.gl.ONE;
            dstColor = this.gl.ZERO;
            srcAlpha = this.gl.ONE;
            dstAlpha = this.gl.ZERO;
            isUsingCompatible = false;
          }
          break;
      }
    }
    this.gl.useProgram(shaderSet.shaderProgram);
    CubismRenderTarget_WebGL.copyBuffer(
      this.gl,
      offscreen,
      renderer.getModelRenderTarget(2)
    );
    this.gl.activeTexture(this.gl.TEXTURE0);
    const tex0 = renderer.getModelRenderTarget(2).getColorBuffer();
    this.gl.bindTexture(this.gl.TEXTURE_2D, tex0);
    this.gl.uniform1i(shaderSet.samplerTexture0Location, 0);
    const matrix4x4 = new CubismMatrix44();
    matrix4x4.loadIdentity();
    this.gl.uniformMatrix4fv(
      shaderSet.uniformMatrixLocation,
      false,
      matrix4x4.getArray()
    );
    const offscreenOpacity = model.getOffscreenOpacity(offscreenIndex);
    const baseColor = new CubismTextureColor(
      offscreenOpacity,
      offscreenOpacity,
      offscreenOpacity,
      offscreenOpacity
    );
    const multiplyAndScreenColor = model.getOverrideMultiplyAndScreenColor();
    const multiplyColor = multiplyAndScreenColor.getOffscreenMultiplyColor(offscreenIndex);
    const screenColor = multiplyAndScreenColor.getOffscreenScreenColor(offscreenIndex);
    this.gl.uniform4f(
      shaderSet.uniformBaseColorLocation,
      baseColor.r,
      baseColor.g,
      baseColor.b,
      baseColor.a
    );
    this.gl.uniform4f(
      shaderSet.uniformMultiplyColorLocation,
      multiplyColor.r,
      multiplyColor.g,
      multiplyColor.b,
      multiplyColor.a
    );
    this.gl.uniform4f(
      shaderSet.uniformScreenColorLocation,
      screenColor.r,
      screenColor.g,
      screenColor.b,
      screenColor.a
    );
    this.gl.activeTexture(this.gl.TEXTURE2);
    if (!isUsingCompatible) {
      const tex1 = renderer.getModelRenderTarget(1).getColorBuffer();
      this.gl.bindTexture(this.gl.TEXTURE_2D, tex1);
      this.gl.uniform1i(shaderSet.samplerFrameBufferTextureLocation, 2);
    }
    if (masked) {
      this.gl.activeTexture(this.gl.TEXTURE1);
      const tex2 = renderer.getOffscreenMaskBuffer(
        renderer.getClippingContextBufferForOffscreen()._bufferIndex
      ).getColorBuffer();
      this.gl.bindTexture(this.gl.TEXTURE_2D, tex2);
      this.gl.uniform1i(shaderSet.samplerTexture1Location, 1);
      this.gl.uniformMatrix4fv(
        shaderSet.uniformClipMatrixLocation,
        false,
        renderer.getClippingContextBufferForOffscreen()._matrixForDraw.getArray()
      );
      const channelIndex = renderer.getClippingContextBufferForOffscreen()._layoutChannelIndex;
      const colorChannel = renderer.getClippingContextBufferForOffscreen().getClippingManager().getChannelFlagAsColor(channelIndex);
      this.gl.uniform4f(
        shaderSet.uniformChannelFlagLocation,
        colorChannel.r,
        colorChannel.g,
        colorChannel.b,
        colorChannel.a
      );
      if (model.isBlendModeEnabled()) {
        this.gl.uniform1f(
          shaderSet.uniformInvertMaskFlagLocation,
          invertedMask ? 1 : 0
        );
      }
    }
    if (!renderer._bufferData.vertex) {
      renderer._bufferData.vertex = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.vertex);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      s_renderTargetVertexArray,
      this.gl.STATIC_DRAW
    );
    this.gl.enableVertexAttribArray(shaderSet.attributePositionLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributePositionLocation,
      2,
      this.gl.FLOAT,
      false,
      Float32Array.BYTES_PER_ELEMENT * 2,
      0
    );
    if (!renderer._bufferData.uv) {
      renderer._bufferData.uv = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.uv);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      s_renderTargetReverseUvArray,
      this.gl.STATIC_DRAW
    );
    this.gl.enableVertexAttribArray(shaderSet.attributeTexCoordLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      false,
      Float32Array.BYTES_PER_ELEMENT * 2,
      0
    );
    this.gl.blendFuncSeparate(srcColor, dstColor, srcAlpha, dstAlpha);
  }
  /**
   * マスク用のシェーダプログラムの一連のセットアップを実行する
   *
   * @param renderer レンダラー
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  setupShaderProgramForMask(renderer, model, index) {
    if (!renderer.isPremultipliedAlpha()) {
      CubismLogError("NoPremultipliedAlpha is not allowed");
    }
    if (this._shaderSets.length == 0) {
      this.generateShaders();
    }
    if (this._isShaderLoaded == false) {
      CubismLogWarning("Shader program is not initialized.");
      return;
    }
    const shaderSet = this._shaderSets[0 /* ShaderNames_SetupMask */];
    this.gl.useProgram(shaderSet.shaderProgram);
    if (renderer._bufferData.vertex == null) {
      renderer._bufferData.vertex = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.vertex);
    const vertexArray = model.getDrawableVertices(index);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, vertexArray, this.gl.DYNAMIC_DRAW);
    this.gl.enableVertexAttribArray(shaderSet.attributePositionLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributePositionLocation,
      2,
      this.gl.FLOAT,
      false,
      0,
      0
    );
    if (renderer._bufferData.uv == null) {
      renderer._bufferData.uv = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.uv);
    const textureNo = model.getDrawableTextureIndex(index);
    const textureId = renderer.getBindedTextures().get(textureNo);
    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, textureId);
    this.gl.uniform1i(shaderSet.samplerTexture0Location, 0);
    if (renderer._bufferData.uv == null) {
      renderer._bufferData.uv = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.uv);
    const uvArray = model.getDrawableVertexUvs(index);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, uvArray, this.gl.DYNAMIC_DRAW);
    this.gl.enableVertexAttribArray(shaderSet.attributeTexCoordLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      false,
      0,
      0
    );
    const channelIndex = renderer.getClippingContextBufferForMask()._layoutChannelIndex;
    const colorChannel = renderer.getClippingContextBufferForMask().getClippingManager().getChannelFlagAsColor(channelIndex);
    this.gl.uniform4f(
      shaderSet.uniformChannelFlagLocation,
      colorChannel.r,
      colorChannel.g,
      colorChannel.b,
      colorChannel.a
    );
    this.gl.uniformMatrix4fv(
      shaderSet.uniformClipMatrixLocation,
      false,
      renderer.getClippingContextBufferForMask()._matrixForMask.getArray()
    );
    const rect = renderer.getClippingContextBufferForMask()._layoutBounds;
    this.gl.uniform4f(
      shaderSet.uniformBaseColorLocation,
      rect.x * 2 - 1,
      rect.y * 2 - 1,
      rect.getRight() * 2 - 1,
      rect.getBottom() * 2 - 1
    );
    const srcColor = this.gl.ZERO;
    const dstColor = this.gl.ONE_MINUS_SRC_COLOR;
    const srcAlpha = this.gl.ZERO;
    const dstAlpha = this.gl.ONE_MINUS_SRC_ALPHA;
    if (renderer._bufferData.index == null) {
      renderer._bufferData.index = this.gl.createBuffer();
    }
    const indexArray = model.getDrawableVertexIndices(index);
    this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      renderer._bufferData.index
    );
    this.gl.bufferData(
      this.gl.ELEMENT_ARRAY_BUFFER,
      indexArray,
      this.gl.DYNAMIC_DRAW
    );
    this.gl.blendFuncSeparate(srcColor, dstColor, srcAlpha, dstAlpha);
  }
  /**
   * オフスクリーンのレンダリングターゲット用のシェーダープログラムを設定する
   *
   * @param renderer レンダラー
   */
  setupShaderProgramForOffscreenRenderTarget(renderer) {
    if (this._shaderSets.length == 0) {
      this.generateShaders();
    }
    if (this._isShaderLoaded == false) {
      CubismLogWarning("Shader program is not initialized.");
      return;
    }
    const baseColor = renderer.getModelColor();
    baseColor.r *= baseColor.a;
    baseColor.g *= baseColor.a;
    baseColor.b *= baseColor.a;
    this.copyTexture(renderer, baseColor);
  }
  /**
   * オフスクリーンのレンダリングターゲットの内容をコピーする
   *
   * @param renderer レンダラー
   * @param baseColor ベースカラー
   */
  copyTexture(renderer, baseColor) {
    const srcColor = this.gl.ONE;
    const dstColor = this.gl.ONE_MINUS_SRC_ALPHA;
    const srcAlpha = this.gl.ONE;
    const dstAlpha = this.gl.ONE_MINUS_SRC_ALPHA;
    const shaderSet = this._shaderSets[10];
    this.gl.useProgram(shaderSet.shaderProgram);
    this.gl.uniform4f(
      shaderSet.uniformBaseColorLocation,
      baseColor.r,
      baseColor.g,
      baseColor.b,
      baseColor.a
    );
    this.gl.activeTexture(this.gl.TEXTURE0);
    const tex = renderer.getModelRenderTarget(0).getColorBuffer();
    this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
    this.gl.uniform1i(shaderSet.samplerTexture0Location, 0);
    if (!renderer._bufferData.vertex) {
      renderer._bufferData.vertex = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.vertex);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      s_renderTargetVertexArray,
      this.gl.STATIC_DRAW
    );
    this.gl.enableVertexAttribArray(shaderSet.attributePositionLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributePositionLocation,
      2,
      this.gl.FLOAT,
      false,
      Float32Array.BYTES_PER_ELEMENT * 2,
      0
    );
    if (!renderer._bufferData.uv) {
      renderer._bufferData.uv = this.gl.createBuffer();
    }
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, renderer._bufferData.uv);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      s_renderTargetUvArray,
      this.gl.STATIC_DRAW
    );
    this.gl.enableVertexAttribArray(shaderSet.attributeTexCoordLocation);
    this.gl.vertexAttribPointer(
      shaderSet.attributeTexCoordLocation,
      2,
      this.gl.FLOAT,
      false,
      Float32Array.BYTES_PER_ELEMENT * 2,
      0
    );
    this.gl.blendFuncSeparate(srcColor, dstColor, srcAlpha, dstAlpha);
  }
  /**
   * シェーダープログラムを解放する
   */
  releaseShaderProgram() {
    for (let i = 0; i < this._shaderSets.length; i++) {
      this.gl.deleteProgram(this._shaderSets[i].shaderProgram);
      this._shaderSets[i].shaderProgram = 0;
      this._shaderSets[i] = void 0;
      this._shaderSets[i] = null;
    }
  }
  /**
   * シェーダープログラムを初期化する
   *
   * @param vertShaderSrc 頂点シェーダのソース
   * @param fragShaderSrc フラグメントシェーダのソース
   */
  generateShaders() {
    if (this._isShaderLoading) {
      return;
    }
    this._isShaderLoading = true;
    this._isShaderLoaded = false;
    this._shaderSets.length = this._shaderCount;
    for (let i = 0; i < this._shaderCount; i++) {
      this._shaderSets[i] = new CubismShaderSet();
    }
    this.loadShaders().then(() => {
      this.registerShader();
      this.registerBlendShader();
      this._isShaderLoading = false;
      this._isShaderLoaded = true;
    }).catch((error) => {
      this._isShaderLoading = false;
      console.error("Failed to load shaders:", error);
    });
  }
  /**
   * シェーダープログラムを登録する
   */
  registerShader() {
    const vertexShaderSrc = this._vertShaderSrc;
    const vertexShaderSrcMasked = this._vertShaderSrcMasked;
    const vertexShaderSrcSetupMask = this._vertShaderSrcSetupMask;
    const fragmentShaderSrcSetupMask = this._fragShaderSrcSetupMask;
    const fragmentShaderSrcPremultipliedAlpha = this._fragShaderSrcPremultipliedAlpha;
    const fragmentShaderSrcMaskPremultipliedAlpha = this._fragShaderSrcMaskPremultipliedAlpha;
    const fragmentShaderSrcMaskInvertedPremultipliedAlpha = this._fragShaderSrcMaskInvertedPremultipliedAlpha;
    this._shaderSets[0].shaderProgram = this.loadShaderProgram(
      vertexShaderSrcSetupMask,
      fragmentShaderSrcSetupMask
    );
    this._shaderSets[1].shaderProgram = this.loadShaderProgram(
      vertexShaderSrc,
      fragmentShaderSrcPremultipliedAlpha
    );
    this._shaderSets[2].shaderProgram = this.loadShaderProgram(
      vertexShaderSrcMasked,
      fragmentShaderSrcMaskPremultipliedAlpha
    );
    this._shaderSets[3].shaderProgram = this.loadShaderProgram(
      vertexShaderSrcMasked,
      fragmentShaderSrcMaskInvertedPremultipliedAlpha
    );
    this._shaderSets[4].shaderProgram = this._shaderSets[1].shaderProgram;
    this._shaderSets[5].shaderProgram = this._shaderSets[2].shaderProgram;
    this._shaderSets[6].shaderProgram = this._shaderSets[3].shaderProgram;
    this._shaderSets[7].shaderProgram = this._shaderSets[1].shaderProgram;
    this._shaderSets[8].shaderProgram = this._shaderSets[2].shaderProgram;
    this._shaderSets[9].shaderProgram = this._shaderSets[3].shaderProgram;
    this._shaderSets[0].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[0].shaderProgram,
      "a_position"
    );
    this._shaderSets[0].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[0].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[0].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[0].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[0].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[0].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[0].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[0].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[0].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[0].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[1].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[1].shaderProgram,
      "a_position"
    );
    this._shaderSets[1].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[1].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[1].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[1].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[1].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[1].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[1].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[1].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[1].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[1].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[1].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[1].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[2].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[2].shaderProgram,
      "a_position"
    );
    this._shaderSets[2].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[2].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[2].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[2].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[2].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[2].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[2].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[2].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[2].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[2].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[2].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[3].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[3].shaderProgram,
      "a_position"
    );
    this._shaderSets[3].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[3].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[3].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[3].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[3].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[3].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[3].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[3].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[3].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[3].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[3].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[4].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[4].shaderProgram,
      "a_position"
    );
    this._shaderSets[4].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[4].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[4].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[4].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[4].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[4].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[4].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[4].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[4].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[4].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[4].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[4].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[5].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[5].shaderProgram,
      "a_position"
    );
    this._shaderSets[5].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[5].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[5].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[5].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[5].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[5].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[5].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[5].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[5].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[5].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[5].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[6].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[6].shaderProgram,
      "a_position"
    );
    this._shaderSets[6].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[6].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[6].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[6].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[6].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[6].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[6].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[6].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[6].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[6].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[6].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[7].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[7].shaderProgram,
      "a_position"
    );
    this._shaderSets[7].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[7].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[7].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[7].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[7].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[7].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[7].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[7].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[7].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[7].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[7].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[7].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[8].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[8].shaderProgram,
      "a_position"
    );
    this._shaderSets[8].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[8].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[8].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[8].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[8].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[8].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[8].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[8].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[8].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[8].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[8].shaderProgram,
      "u_screenColor"
    );
    this._shaderSets[9].attributePositionLocation = this.gl.getAttribLocation(
      this._shaderSets[9].shaderProgram,
      "a_position"
    );
    this._shaderSets[9].attributeTexCoordLocation = this.gl.getAttribLocation(
      this._shaderSets[9].shaderProgram,
      "a_texCoord"
    );
    this._shaderSets[9].samplerTexture0Location = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "s_texture0"
    );
    this._shaderSets[9].samplerTexture1Location = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "s_texture1"
    );
    this._shaderSets[9].uniformMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_matrix"
    );
    this._shaderSets[9].uniformClipMatrixLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_clipMatrix"
    );
    this._shaderSets[9].uniformChannelFlagLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_channelFlag"
    );
    this._shaderSets[9].uniformBaseColorLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_baseColor"
    );
    this._shaderSets[9].uniformMultiplyColorLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_multiplyColor"
    );
    this._shaderSets[9].uniformScreenColorLocation = this.gl.getUniformLocation(
      this._shaderSets[9].shaderProgram,
      "u_screenColor"
    );
  }
  /**
   * ブレンドモード用のシェーダープログラムを登録する
   */
  registerBlendShader() {
    const vertShaderSrcCopy = this._vertShaderSrcCopy;
    const fragShaderSrcCopy = this._fragShaderSrcCopy;
    const copyShaderSet = this._shaderSets[10];
    copyShaderSet.shaderProgram = this.loadShaderProgram(
      vertShaderSrcCopy,
      fragShaderSrcCopy
    );
    copyShaderSet.attributeTexCoordLocation = this.gl.getAttribLocation(
      copyShaderSet.shaderProgram,
      "a_texCoord"
    );
    copyShaderSet.attributePositionLocation = this.gl.getAttribLocation(
      copyShaderSet.shaderProgram,
      "a_position"
    );
    copyShaderSet.uniformBaseColorLocation = this.gl.getUniformLocation(
      copyShaderSet.shaderProgram,
      "u_baseColor"
    );
    let shaderSetIndex = 11;
    for (let colorBlendIndex = 0; colorBlendIndex < this._colorBlendValues.length; colorBlendIndex++) {
      if (this._colorBlendValues[colorBlendIndex] == -1 /* ColorBlend_None */ || this._colorBlendValues[colorBlendIndex] == CubismColorBlend.ColorBlend_AddCompatible || this._colorBlendValues[colorBlendIndex] == CubismColorBlend.ColorBlend_MultiplyCompatible) {
        continue;
      }
      const colorBlendValue = this._colorBlendValues[colorBlendIndex];
      const colorBlendName = this._colorBlendMap.get(colorBlendValue).toUpperCase();
      const colorBlendMacro = `#define COLOR_BLEND_${colorBlendName}
`;
      for (let alphablendIndex = 0; alphablendIndex < this._alphaBlendValues.length; alphablendIndex++) {
        if (this._alphaBlendValues[alphablendIndex] == -1 /* AlphaBlend_None */ || this._colorBlendValues[colorBlendIndex] == CubismColorBlend.ColorBlend_Normal && this._alphaBlendValues[alphablendIndex] == 0 /* AlphaBlend_Over */) {
          continue;
        }
        const alphaBlendValue = this._alphaBlendValues[alphablendIndex];
        const alphaBlendName = this._alphaBlendMap.get(alphaBlendValue).toUpperCase();
        const alphaBlendMacro = `#define ALPHA_BLEND_${alphaBlendName}
`;
        this.generateBlendShader(
          colorBlendMacro,
          alphaBlendMacro,
          shaderSetIndex
        );
        this._blendShaderSetMap.set(
          this._colorBlendMap.get(this._colorBlendValues[colorBlendIndex]) + this._alphaBlendMap.get(this._alphaBlendValues[alphablendIndex]),
          shaderSetIndex
        );
        shaderSetIndex += 3 /* ShaderType_Count */;
      }
    }
  }
  /**
   * ブレンドモード用のシェーダープログラムを生成する
   *
   * @param colorBlendMacro カラーブレンド用のマクロ
   * @param alphaBlendMacro アルファブレンド用のマクロ
   * @param shaderSetBaseIndex _shaderSets のインデックス
   */
  generateBlendShader(colorBlendMacro, alphaBlendMacro, shaderSetBaseIndex) {
    for (let shaderTypeIndex = 0; shaderTypeIndex < 3 /* ShaderType_Count */; shaderTypeIndex++) {
      let vertexShaderSrc = "";
      let fragmentShaderStr = "precision mediump float;\n";
      const shaderSetIndex = shaderSetBaseIndex + shaderTypeIndex;
      fragmentShaderStr += colorBlendMacro;
      fragmentShaderStr += alphaBlendMacro;
      fragmentShaderStr += this._fragShaderSrcColorBlend;
      fragmentShaderStr += this._fragShaderSrcAlphaBlend;
      if (shaderTypeIndex == 1 /* ShaderType_Masked */ || shaderTypeIndex == 2 /* ShaderType_MaskedInverted */) {
        const clippingMaskMacro = "#define CLIPPING_MASK\n";
        vertexShaderSrc += clippingMaskMacro;
        fragmentShaderStr += clippingMaskMacro;
      }
      vertexShaderSrc += this._vertShaderSrcBlend;
      fragmentShaderStr += this._fragShaderSrcBlend;
      this._shaderSets[shaderSetIndex].shaderProgram = this.loadShaderProgram(
        vertexShaderSrc,
        fragmentShaderStr
      );
      this._shaderSets[shaderSetIndex].attributePositionLocation = this.gl.getAttribLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "a_position"
      );
      this._shaderSets[shaderSetIndex].attributeTexCoordLocation = this.gl.getAttribLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "a_texCoord"
      );
      this._shaderSets[shaderSetIndex].samplerTexture0Location = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "s_texture0"
      );
      this._shaderSets[shaderSetIndex].uniformMatrixLocation = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "u_matrix"
      );
      this._shaderSets[shaderSetIndex].uniformBaseColorLocation = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "u_baseColor"
      );
      this._shaderSets[shaderSetIndex].uniformMultiplyColorLocation = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "u_multiplyColor"
      );
      this._shaderSets[shaderSetIndex].uniformScreenColorLocation = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "u_screenColor"
      );
      this._shaderSets[shaderSetIndex].samplerFrameBufferTextureLocation = this.gl.getUniformLocation(
        this._shaderSets[shaderSetIndex].shaderProgram,
        "s_blendTexture"
      );
      if (shaderTypeIndex == 1 /* ShaderType_Masked */ || shaderTypeIndex == 2 /* ShaderType_MaskedInverted */) {
        this._shaderSets[shaderSetIndex].samplerTexture1Location = this.gl.getUniformLocation(
          this._shaderSets[shaderSetIndex].shaderProgram,
          "s_texture1"
        );
        this._shaderSets[shaderSetIndex].uniformClipMatrixLocation = this.gl.getUniformLocation(
          this._shaderSets[shaderSetIndex].shaderProgram,
          "u_clipMatrix"
        );
        this._shaderSets[shaderSetIndex].uniformChannelFlagLocation = this.gl.getUniformLocation(
          this._shaderSets[shaderSetIndex].shaderProgram,
          "u_channelFlag"
        );
        this._shaderSets[shaderSetIndex].uniformInvertMaskFlagLocation = this.gl.getUniformLocation(
          this._shaderSets[shaderSetIndex].shaderProgram,
          "u_invertClippingMask"
        );
      }
    }
  }
  /**
   * シェーダプログラムをロードしてアドレスを返す
   *
   * @param vertexShaderSource    頂点シェーダのソース
   * @param fragmentShaderSource  フラグメントシェーダのソース
   *
   * @return シェーダプログラムのアドレス
   */
  loadShaderProgram(vertexShaderSource, fragmentShaderSource) {
    let shaderProgram = this.gl.createProgram();
    let vertShader = this.compileShaderSource(
      this.gl.VERTEX_SHADER,
      vertexShaderSource
    );
    if (!vertShader) {
      CubismLogError("Vertex shader compile error!");
      return 0;
    }
    let fragShader = this.compileShaderSource(
      this.gl.FRAGMENT_SHADER,
      fragmentShaderSource
    );
    if (!fragShader) {
      CubismLogError("Fragment shader compile error!");
      return 0;
    }
    this.gl.attachShader(shaderProgram, vertShader);
    this.gl.attachShader(shaderProgram, fragShader);
    this.gl.linkProgram(shaderProgram);
    const linkStatus = this.gl.getProgramParameter(
      shaderProgram,
      this.gl.LINK_STATUS
    );
    if (!linkStatus) {
      CubismLogError("Failed to link program: {0}", shaderProgram);
      this.gl.deleteShader(vertShader);
      vertShader = 0;
      this.gl.deleteShader(fragShader);
      fragShader = 0;
      if (shaderProgram) {
        this.gl.deleteProgram(shaderProgram);
        shaderProgram = 0;
      }
      return 0;
    }
    this.gl.deleteShader(vertShader);
    this.gl.deleteShader(fragShader);
    return shaderProgram;
  }
  /**
   * シェーダープログラムをコンパイルする
   *
   * @param shaderType シェーダタイプ(Vertex/Fragment)
   * @param shaderSource シェーダソースコード
   *
   * @return コンパイルされたシェーダープログラム
   */
  compileShaderSource(shaderType, shaderSource) {
    const source = shaderSource;
    const shader = this.gl.createShader(shaderType);
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!shader) {
      const log = this.gl.getShaderInfoLog(shader);
      CubismLogError("Shader compile log: {0} ", log);
    }
    const status = this.gl.getShaderParameter(
      shader,
      this.gl.COMPILE_STATUS
    );
    if (!status) {
      const log = this.gl.getShaderInfoLog(shader);
      CubismLogError("Shader compile log: {0} ", log);
      this.gl.deleteShader(shader);
      return null;
    }
    return shader;
  }
  /**
   * WebGLレンダリングコンテキストを設定する
   *
   * @param gl WebGLレンダリングコンテキスト
   */
  setGl(gl2) {
    this.gl = gl2;
  }
  /**
   * ブレンドモード用のシェーダーパスを設定する
   *
   * @param shaderPath シェーダーパス
   */
  setShaderPath(shaderPath) {
    this._shaderPath = shaderPath;
  }
  /**
   * シェーダーパスを取得する
   *
   * @return シェーダーパス
   */
  getShaderPath() {
    return this._shaderPath;
  }
  // シェーダーパス
};
var CubismShaderManager_WebGL = class _CubismShaderManager_WebGL {
  /**
   * インスタンスを取得する（シングルトン）
   *
   * @return インスタンス
   */
  static getInstance() {
    if (s_instance == null) {
      s_instance = new _CubismShaderManager_WebGL();
    }
    return s_instance;
  }
  /**
   * インスタンスを開放する（シングルトン）
   */
  static deleteInstance() {
    if (s_instance) {
      s_instance.release();
      s_instance = null;
    }
  }
  /**
   * Privateなコンストラクタ
   */
  constructor() {
    this._shaderMap = /* @__PURE__ */ new Map();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    for (const item of this._shaderMap) {
      item[1].release();
    }
    this._shaderMap.clear();
  }
  /**
   * GLContextをキーにShaderを取得する
   *
   * @param gl glコンテキスト
   *
   * @return shaderを返す
   */
  getShader(gl2) {
    return this._shaderMap.get(gl2);
  }
  /**
   * GLContextを登録する
   *
   * @param gl glコンテキスト
   */
  setGlContext(gl2) {
    if (!this._shaderMap.has(gl2)) {
      const instance = new CubismShader_WebGL();
      instance.setGl(gl2);
      this._shaderMap.set(gl2, instance);
    }
  }
};
var CubismShaderSet = class {
  // シェーダープログラムに渡す変数のアドレス（InvertMask）
};
var ShaderNames = /* @__PURE__ */ ((ShaderNames2) => {
  ShaderNames2[ShaderNames2["ShaderNames_SetupMask"] = 0] = "ShaderNames_SetupMask";
  ShaderNames2[ShaderNames2["ShaderNames_NormalPremultipliedAlpha"] = 1] = "ShaderNames_NormalPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_NormalMaskedPremultipliedAlpha"] = 2] = "ShaderNames_NormalMaskedPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_NomralMaskedInvertedPremultipliedAlpha"] = 3] = "ShaderNames_NomralMaskedInvertedPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_AddPremultipliedAlpha"] = 4] = "ShaderNames_AddPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_AddMaskedPremultipliedAlpha"] = 5] = "ShaderNames_AddMaskedPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_AddMaskedPremultipliedAlphaInverted"] = 6] = "ShaderNames_AddMaskedPremultipliedAlphaInverted";
  ShaderNames2[ShaderNames2["ShaderNames_MultPremultipliedAlpha"] = 7] = "ShaderNames_MultPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_MultMaskedPremultipliedAlpha"] = 8] = "ShaderNames_MultMaskedPremultipliedAlpha";
  ShaderNames2[ShaderNames2["ShaderNames_MultMaskedPremultipliedAlphaInverted"] = 9] = "ShaderNames_MultMaskedPremultipliedAlphaInverted";
  ShaderNames2[ShaderNames2["ShaderNames_ShaderCount"] = 10] = "ShaderNames_ShaderCount";
  return ShaderNames2;
})(ShaderNames || {});
var Live2DCubismFramework30;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismShaderSet = CubismShaderSet;
  Live2DCubismFramework36.CubismShader_WebGL = CubismShader_WebGL;
  Live2DCubismFramework36.CubismShaderManager_WebGL = CubismShaderManager_WebGL;
  Live2DCubismFramework36.ShaderNames = ShaderNames;
})(Live2DCubismFramework30 || (Live2DCubismFramework30 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismoffscreenmanager.ts
var CubismRenderTargetContainer = class {
  /**
   * Constructor
   *
   * @param colorBuffer カラーバッファ
   * @param renderTexture レンダーテクスチャ
   * @param inUse 使用中かどうか
   */
  constructor(colorBuffer = null, renderTexture = null, inUse = false) {
    this.colorBuffer = colorBuffer;
    this.renderTexture = renderTexture;
    this.inUse = inUse;
  }
  clear() {
    this.colorBuffer = null;
    this.renderTexture = null;
    this.inUse = false;
  }
  /**
   * カラーバッファを取得
   *
   * @returns カラーバッファ
   */
  getColorBuffer() {
    return this.colorBuffer;
  }
  /**
   * レンダーテクスチャを取得
   *
   * @returns レンダーテクスチャ
   */
  getRenderTexture() {
    return this.renderTexture;
  }
  // Whether this container's render target is currently in use
};
var CubismWebGLContextManager = class {
  constructor(gl2) {
    this.gl = gl2;
    this.offscreenRenderTargetContainers = new Array();
    this.previousActiveRenderTextureMaxCount = 0;
    this.currentActiveRenderTextureCount = 0;
    this.hasResetThisFrame = false;
    this.width = 0;
    this.height = 0;
  }
  release() {
    if (this.offscreenRenderTargetContainers != null) {
      for (let index = 0; index < this.offscreenRenderTargetContainers.length; ++index) {
        const container = this.offscreenRenderTargetContainers[index];
        this.gl.deleteTexture(container.colorBuffer);
        this.gl.deleteFramebuffer(container.renderTexture);
      }
      this.offscreenRenderTargetContainers.length = 0;
      this.offscreenRenderTargetContainers = null;
    }
  }
  // 高さ
};
var CubismWebGLOffscreenManager = class _CubismWebGLOffscreenManager {
  /**
   * コンストラクタ
   */
  constructor() {
    this._contextManagers = /* @__PURE__ */ new Map();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    if (this._contextManagers != null) {
      for (const manager of this._contextManagers.values()) {
        manager.release();
      }
      this._contextManagers.clear();
      this._contextManagers = null;
    }
    _CubismWebGLOffscreenManager._instance = null;
  }
  /**
   * インスタンスの取得
   *
   * @return インスタンス
   */
  static getInstance() {
    if (this._instance == null) {
      this._instance = new _CubismWebGLOffscreenManager();
    }
    return this._instance;
  }
  /**
   * WebGLContextに対応するマネージャーを取得または作成
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @return WebGLContextManager
   */
  getContextManager(gl2) {
    if (!this._contextManagers.has(gl2)) {
      this._contextManagers.set(gl2, new CubismWebGLContextManager(gl2));
    }
    return this._contextManagers.get(gl2);
  }
  /**
   * 指定されたWebGLContextのマネージャーを削除
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  removeContext(gl2) {
    if (this._contextManagers.has(gl2)) {
      const manager = this._contextManagers.get(gl2);
      manager.release();
      this._contextManagers.delete(gl2);
    }
  }
  /**
   * 初期化処理
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param width 幅
   * @param height 高さ
   */
  initialize(gl2, width, height) {
    const contextManager = this.getContextManager(gl2);
    if (contextManager.offscreenRenderTargetContainers != null) {
      for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
        const container = contextManager.offscreenRenderTargetContainers[index];
        contextManager.gl.deleteTexture(container.colorBuffer);
        contextManager.gl.deleteFramebuffer(container.renderTexture);
        container.clear();
      }
      contextManager.offscreenRenderTargetContainers.length = 0;
    } else {
      contextManager.offscreenRenderTargetContainers = new Array();
    }
    contextManager.width = width;
    contextManager.height = height;
    contextManager.previousActiveRenderTextureMaxCount = 0;
    contextManager.currentActiveRenderTextureCount = 0;
    contextManager.hasResetThisFrame = false;
  }
  /**
   * モデルを描画する前に呼び出すフレーム開始時の処理を行う
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  beginFrameProcess(gl2) {
    const contextManager = this.getContextManager(gl2);
    if (contextManager.hasResetThisFrame) {
      return;
    }
    contextManager.previousActiveRenderTextureMaxCount = 0;
    contextManager.hasResetThisFrame = true;
  }
  /**
   * モデルの描画が終わった後に呼び出すフレーム終了時の処理
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  endFrameProcess(gl2) {
    const contextManager = this.getContextManager(gl2);
    contextManager.hasResetThisFrame = false;
  }
  /**
   * コンテナサイズの取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  getContainerSize(gl2) {
    const contextManager = this.getContextManager(gl2);
    if (contextManager.offscreenRenderTargetContainers == null) {
      return 0;
    }
    return contextManager.offscreenRenderTargetContainers.length;
  }
  /**
   * 使用可能なリソースコンテナの取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param width 幅
   * @param height 高さ
   * @param previousFramebuffer 前のフレームバッファ
   * @return 使用可能なリソースコンテナ
   */
  getOffscreenRenderTargetContainers(gl2, width, height, previousFramebuffer) {
    const contextManager = this.getContextManager(gl2);
    if (contextManager.width != width || contextManager.height != height || contextManager.offscreenRenderTargetContainers == null) {
      this.initialize(gl2, width, height);
    }
    this.updateRenderTargetContainerCount(gl2);
    const container = this.getUnusedOffscreenRenderTargetContainer(gl2);
    if (container != null) {
      return container;
    }
    const offscreenRenderTextureContainer = this.createOffscreenRenderTargetContainer(
      gl2,
      width,
      height,
      previousFramebuffer
    );
    return offscreenRenderTextureContainer;
  }
  /**
   * リソースコンテナの使用状態を取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param renderTexture WebGLFramebuffer
   * @return 使用中はtrue、未使用の場合はfalse
   */
  getUsingRenderTextureState(gl2, renderTexture) {
    const contextManager = this.getContextManager(gl2);
    for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
      if (contextManager.offscreenRenderTargetContainers[index].renderTexture == renderTexture) {
        return contextManager.offscreenRenderTargetContainers[index].inUse;
      }
    }
    return true;
  }
  /**
   * リソースコンテナの使用を開始する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param renderTexture WebGLFramebuffer
   */
  startUsingRenderTexture(gl2, renderTexture) {
    const contextManager = this.getContextManager(gl2);
    for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
      if (contextManager.offscreenRenderTargetContainers[index].renderTexture != renderTexture) {
        continue;
      }
      contextManager.offscreenRenderTargetContainers[index].inUse = true;
      this.updateRenderTargetContainerCount(gl2);
      break;
    }
  }
  /**
   * リソースコンテナの使用を終了する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param renderTexture WebGLFramebuffer
   */
  stopUsingRenderTexture(gl2, renderTexture) {
    const contextManager = this.getContextManager(gl2);
    for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
      if (contextManager.offscreenRenderTargetContainers[index].renderTexture != renderTexture) {
        continue;
      }
      contextManager.offscreenRenderTargetContainers[index].inUse = false;
      contextManager.currentActiveRenderTextureCount--;
      if (contextManager.currentActiveRenderTextureCount < 0) {
        contextManager.currentActiveRenderTextureCount = 0;
      }
      break;
    }
  }
  /**
   * リソースコンテナの使用を全て終了する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  stopUsingAllRenderTextures(gl2) {
    const contextManager = this.getContextManager(gl2);
    for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
      contextManager.offscreenRenderTargetContainers[index].inUse = false;
    }
    contextManager.currentActiveRenderTextureCount = 0;
  }
  /**
   * 使用されていないリソースコンテナを解放する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  releaseStaleRenderTextures(gl2) {
    const contextManager = this.getContextManager(gl2);
    const listSize = contextManager.offscreenRenderTargetContainers.length;
    if (contextManager.hasResetThisFrame || listSize === 0) {
      return;
    }
    let findPos = 0;
    let resize = contextManager.previousActiveRenderTextureMaxCount;
    for (let i = listSize; contextManager.previousActiveRenderTextureMaxCount < i; --i) {
      const index = i - 1;
      if (contextManager.offscreenRenderTargetContainers[index].inUse) {
        let isFind = false;
        for (; findPos < contextManager.previousActiveRenderTextureMaxCount; ++findPos) {
          if (!contextManager.offscreenRenderTargetContainers[findPos].inUse) {
            const tempContainer = contextManager.offscreenRenderTargetContainers[findPos];
            contextManager.offscreenRenderTargetContainers[findPos] = contextManager.offscreenRenderTargetContainers[index];
            contextManager.offscreenRenderTargetContainers[findPos].inUse = true;
            contextManager.offscreenRenderTargetContainers[index] = tempContainer;
            contextManager.offscreenRenderTargetContainers[index].inUse = false;
            isFind = true;
            break;
          }
        }
        if (!isFind) {
          resize = i;
          break;
        }
      }
      const container = contextManager.offscreenRenderTargetContainers[index];
      contextManager.gl.bindTexture(contextManager.gl.TEXTURE_2D, null);
      contextManager.gl.deleteTexture(container.colorBuffer);
      contextManager.gl.bindFramebuffer(contextManager.gl.FRAMEBUFFER, null);
      contextManager.gl.deleteFramebuffer(container.renderTexture);
      container.clear();
    }
    updateSize(contextManager.offscreenRenderTargetContainers, resize);
  }
  /**
   * 直前のアクティブなレンダーターゲットの最大数を取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @returns 直前のアクティブなレンダーターゲットの最大数
   */
  getPreviousActiveRenderTextureCount(gl2) {
    const contextManager = this.getContextManager(gl2);
    return contextManager.previousActiveRenderTextureMaxCount;
  }
  /**
   * 現在のアクティブなレンダーターゲットの数を取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @returns 現在のアクティブなレンダーターゲットの数
   */
  getCurrentActiveRenderTextureCount(gl2) {
    const contextManager = this.getContextManager(gl2);
    return contextManager.currentActiveRenderTextureCount;
  }
  /**
   * 現在のアクティブなレンダーターゲットの数を更新
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   */
  updateRenderTargetContainerCount(gl2) {
    const contextManager = this.getContextManager(gl2);
    ++contextManager.currentActiveRenderTextureCount;
    contextManager.previousActiveRenderTextureMaxCount = contextManager.currentActiveRenderTextureCount > contextManager.previousActiveRenderTextureMaxCount ? contextManager.currentActiveRenderTextureCount : contextManager.previousActiveRenderTextureMaxCount;
  }
  /**
   * 使用されていないリソースコンテナの取得
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @return 使用されていないリソースコンテナ
   */
  getUnusedOffscreenRenderTargetContainer(gl2) {
    const contextManager = this.getContextManager(gl2);
    for (let index = 0; index < contextManager.offscreenRenderTargetContainers.length; ++index) {
      const container = contextManager.offscreenRenderTargetContainers[index];
      if (container.inUse == false) {
        container.inUse = true;
        return container;
      }
    }
    return null;
  }
  /**
   * 新たにリソースコンテナを作成する。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   * @param width 幅
   * @param height 高さ
   * @param previousFramebuffer 前のフレームバッファ
   * @return 作成されたリソースコンテナ
   */
  createOffscreenRenderTargetContainer(gl2, width, height, previousFramebuffer) {
    const renderTarget = new CubismRenderTarget_WebGL();
    if (!renderTarget.createRenderTarget(gl2, width, height, previousFramebuffer)) {
      CubismLogError("Failed to create offscreen render texture.");
      return null;
    }
    const offscreenRenderTextureContainer = new CubismRenderTargetContainer(
      renderTarget.getColorBuffer(),
      renderTarget.getRenderTexture(),
      true
    );
    const contextManager = this.getContextManager(gl2);
    contextManager.offscreenRenderTargetContainers.push(
      offscreenRenderTextureContainer
    );
    return offscreenRenderTextureContainer;
  }
  // WebGLContextごとのマネージャー
};

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismoffscreenrendertarget_webgl.ts
var CubismOffscreenRenderTarget_WebGL = class extends CubismRenderTarget_WebGL {
  /**
   * リソースコンテナマネージャを初期化する。
   *
   * @param displayBufferWidth レンダーターゲットの幅
   * @param displayBufferHeight レンダーターゲットの高さ
   */
  initializeOffscreenManager(gl2, displayBufferWidth, displayBufferHeight) {
    this._gl = gl2;
    this._webGLOffscreenManager = CubismWebGLOffscreenManager.getInstance();
    if (this._webGLOffscreenManager.getContainerSize(gl2) === 0) {
      this._webGLOffscreenManager.initialize(
        gl2,
        displayBufferWidth,
        displayBufferHeight
      );
    }
  }
  /**
   * オフスクリーン描画用レンダーターゲットをセットする。
   *
   * @param gl WebGLRenderingContextまたはWebGL2RenderingContext
   *          NOTE: Cubism 5.3以降のモデルが使用される場合はWebGL2RenderingContextを使用すること。
   * @param displayBufferWidth レンダーターゲットの幅
   * @param displayBufferHeight レンダーターゲットの高さ
   * @param previousFramebuffer 前のフレームバッファ
   */
  setOffscreenRenderTarget(gl2, displayBufferWidth, displayBufferHeight, previousFramebuffer) {
    if (this._webGLOffscreenManager == null) {
      this.initializeOffscreenManager(
        gl2,
        displayBufferWidth,
        displayBufferHeight
      );
    }
    const offscreenRenderTargetContainer = this._webGLOffscreenManager.getOffscreenRenderTargetContainers(
      gl2,
      displayBufferWidth,
      displayBufferHeight,
      previousFramebuffer
    );
    if (offscreenRenderTargetContainer == null) {
      CubismLogError("Failed to acquire offscreen render texture container.");
      return;
    }
    this._colorBuffer = offscreenRenderTargetContainer.getColorBuffer();
    this._renderTexture = offscreenRenderTargetContainer.getRenderTexture();
    this._bufferWidth = displayBufferWidth;
    this._bufferHeight = displayBufferHeight;
    this._gl = gl2;
    if (this._renderTexture == null) {
      this._renderTexture = previousFramebuffer;
      CubismLogError("Failed to create offscreen render texture.");
    }
    return;
  }
  /**
   * リソースコンテナの使用状態を取得
   *
   * @return 使用中はtrue、未使用の場合はfalse
   */
  getUsingRenderTextureState() {
    if (this._webGLOffscreenManager == null || this._gl == null) {
      return true;
    }
    return this._webGLOffscreenManager.getUsingRenderTextureState(
      this._gl,
      this._renderTexture
    );
  }
  /**
   * リソースコンテナの使用を開始する。
   */
  startUsingRenderTexture() {
    if (this._webGLOffscreenManager == null || this._gl == null) {
      return;
    }
    this._webGLOffscreenManager.startUsingRenderTexture(
      this._gl,
      this._renderTexture
    );
  }
  /**
   * リソースコンテナの使用を終了する。
   */
  stopUsingRenderTexture() {
    if (this._webGLOffscreenManager == null || this._gl == null) {
      return;
    }
    this._webGLOffscreenManager.stopUsingRenderTexture(
      this._gl,
      this._renderTexture
    );
  }
  /**
   * オフスクリーンのインデックスを設定する。
   *
   * @param offscreenIndex オフスクリーンのインデックス
   */
  setOffscreenIndex(offscreenIndex) {
    this._offscreenIndex = offscreenIndex;
  }
  /**
   * オフスクリーンのインデックスを取得する。
   *
   * @return オフスクリーンのインデックス
   */
  getOffscreenIndex() {
    return this._offscreenIndex;
  }
  /**
   * 以前のオフスクリーン描画用レンダーターゲットを設定する。
   *
   * @param oldOffscreen 以前のオフスクリーン描画用レンダーターゲット
   */
  setOldOffscreen(oldOffscreen) {
    this._oldOffscreen = oldOffscreen;
  }
  /**
   * 以前のオフスクリーン描画用レンダーターゲットを取得する。
   *
   * @return 以前のオフスクリーン描画用レンダーターゲット
   */
  getOldOffscreen() {
    return this._oldOffscreen;
  }
  /**
   * 親のオフスクリーン描画用レンダーターゲットを設定する。
   *
   * @param parentOffscreenRenderTarget 親のオフスクリーン描画用レンダーターゲット
   */
  setParentPartOffscreen(parentOffscreenRenderTarget) {
    this._parentOffscreenRenderTarget = parentOffscreenRenderTarget;
  }
  /**
   * 親のオフスクリーン描画用レンダーターゲットを取得する。
   *
   * @return 親のオフスクリーン描画用レンダーターゲット
   */
  getParentPartOffscreen() {
    return this._parentOffscreenRenderTarget;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super();
    this._offscreenIndex = -1;
    this._parentOffscreenRenderTarget = null;
    this._oldOffscreen = null;
    this._webGLOffscreenManager = null;
  }
  release() {
    if (this._webGLOffscreenManager != null && this._gl != null && this._renderTexture != null) {
      this._webGLOffscreenManager.stopUsingRenderTexture(
        this._gl,
        this._renderTexture
      );
    }
    if (this._colorBuffer && this._gl) {
      this._gl.deleteTexture(this._colorBuffer);
      this._colorBuffer = null;
    }
    if (this._renderTexture && this._gl) {
      this._gl.deleteFramebuffer(this._renderTexture);
      this._renderTexture = null;
    }
    if (this._webGLOffscreenManager != null) {
      this._webGLOffscreenManager = null;
    }
    this._oldOffscreen = null;
    this._parentOffscreenRenderTarget = null;
  }
  // WebGLコンテキスト
};

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/rendering/cubismrenderer_webgl.ts
var s_invalidValue = -1;
var s_renderTargetIndexArray = new Uint16Array([
  0,
  1,
  2,
  2,
  1,
  3
]);
var CubismClippingManager_WebGL = class extends CubismClippingManager {
  /**
   * WebGLレンダリングコンテキストを設定する
   *
   * @param gl WebGLレンダリングコンテキスト
   */
  setGL(gl2) {
    this.gl = gl2;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    super(CubismClippingContext_WebGL);
  }
  /**
   * クリッピングコンテキストを作成する。モデル描画時に実行する。
   *
   * @param model モデルのインスタンス
   * @param renderer レンダラのインスタンス
   * @param lastFbo フレームバッファ
   * @param lastViewport ビューポート
   * @param drawObjectType 描画オブジェクトのタイプ
   */
  setupClippingContext(model, renderer, lastFbo, lastViewport, drawObjectType) {
    let usingClipCount = 0;
    for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
      const cc = this._clippingContextListForMask[clipIndex];
      switch (drawObjectType) {
        case 0 /* DrawableObjectType_Drawable */:
        default:
          this.calcClippedDrawableTotalBounds(model, cc);
          break;
        case 1 /* DrawableObjectType_Offscreen */:
          this.calcClippedOffscreenTotalBounds(model, cc);
          break;
      }
      if (cc._isUsing) {
        usingClipCount++;
      }
    }
    if (usingClipCount <= 0) {
      return;
    }
    this.gl.viewport(
      0,
      0,
      this._clippingMaskBufferSize,
      this._clippingMaskBufferSize
    );
    switch (drawObjectType) {
      case 0 /* DrawableObjectType_Drawable */:
      default:
        this._currentMaskBuffer = renderer.getDrawableMaskBuffer(0);
        break;
      case 1 /* DrawableObjectType_Offscreen */:
        this._currentMaskBuffer = renderer.getOffscreenMaskBuffer(0);
        break;
    }
    this._currentMaskBuffer.beginDraw(lastFbo);
    renderer.preDraw();
    this.setupLayoutBounds(usingClipCount);
    if (this._clearedMaskBufferFlags.length != this._renderTextureCount) {
      this._clearedMaskBufferFlags.length = 0;
      this._clearedMaskBufferFlags = new Array(
        this._renderTextureCount
      );
      for (let i = 0; i < this._clearedMaskBufferFlags.length; i++) {
        this._clearedMaskBufferFlags[i] = false;
      }
    }
    for (let index = 0; index < this._clearedMaskBufferFlags.length; index++) {
      this._clearedMaskBufferFlags[index] = false;
    }
    for (let clipIndex = 0; clipIndex < this._clippingContextListForMask.length; clipIndex++) {
      const clipContext = this._clippingContextListForMask[clipIndex];
      const allClipedDrawRect = clipContext._allClippedDrawRect;
      const layoutBoundsOnTex01 = clipContext._layoutBounds;
      const margin = 0.05;
      let scaleX = 0;
      let scaleY = 0;
      let maskBuffer;
      switch (drawObjectType) {
        case 0 /* DrawableObjectType_Drawable */:
        default:
          maskBuffer = renderer.getDrawableMaskBuffer(clipContext._bufferIndex);
          break;
        case 1 /* DrawableObjectType_Offscreen */:
          maskBuffer = renderer.getOffscreenMaskBuffer(
            clipContext._bufferIndex
          );
          break;
      }
      if (this._currentMaskBuffer != maskBuffer) {
        this._currentMaskBuffer.endDraw();
        this._currentMaskBuffer = maskBuffer;
        this._currentMaskBuffer.beginDraw(lastFbo);
        renderer.preDraw();
      }
      this._tmpBoundsOnModel.setRect(allClipedDrawRect);
      this._tmpBoundsOnModel.expand(
        allClipedDrawRect.width * margin,
        allClipedDrawRect.height * margin
      );
      scaleX = layoutBoundsOnTex01.width / this._tmpBoundsOnModel.width;
      scaleY = layoutBoundsOnTex01.height / this._tmpBoundsOnModel.height;
      this.createMatrixForMask(false, layoutBoundsOnTex01, scaleX, scaleY);
      clipContext._matrixForMask.setMatrix(this._tmpMatrixForMask.getArray());
      clipContext._matrixForDraw.setMatrix(this._tmpMatrixForDraw.getArray());
      if (drawObjectType == 1 /* DrawableObjectType_Offscreen */) {
        const invertMvp = renderer.getMvpMatrix().getInvert();
        clipContext._matrixForDraw.multiplyByMatrix(invertMvp);
      }
      const clipDrawCount = clipContext._clippingIdCount;
      for (let i = 0; i < clipDrawCount; i++) {
        const clipDrawIndex = clipContext._clippingIdList[i];
        if (!model.getDrawableDynamicFlagVertexPositionsDidChange(clipDrawIndex)) {
          continue;
        }
        renderer.setIsCulling(model.getDrawableCulling(clipDrawIndex) != false);
        if (!this._clearedMaskBufferFlags[clipContext._bufferIndex]) {
          this.gl.clearColor(1, 1, 1, 1);
          this.gl.clear(this.gl.COLOR_BUFFER_BIT);
          this._clearedMaskBufferFlags[clipContext._bufferIndex] = true;
        }
        renderer.setClippingContextBufferForMask(clipContext);
        renderer.drawMeshWebGL(model, clipDrawIndex);
      }
    }
    this._currentMaskBuffer.endDraw();
    renderer.setClippingContextBufferForMask(null);
    this.gl.viewport(
      lastViewport[0],
      lastViewport[1],
      lastViewport[2],
      lastViewport[3]
    );
  }
  /**
   * マスクの合計数をカウント
   *
   * @return マスクの合計数を返す
   */
  getClippingMaskCount() {
    return this._clippingContextListForMask.length;
  }
  // WebGLレンダリングコンテキスト
};
var CubismClippingContext_WebGL = class extends CubismClippingContext {
  /**
   * 引数付きコンストラクタ
   *
   * @param manager マスクを管理しているマネージャのインスタンス
   * @param clippingDrawableIndices クリップしているDrawableのインデックスリスト
   * @param clipCount クリップしているDrawableの個数
   */
  constructor(manager, clippingDrawableIndices, clipCount) {
    super(clippingDrawableIndices, clipCount);
    this._owner = manager;
  }
  /**
   * このマスクを管理するマネージャのインスタンスを取得する
   *
   * @return クリッピングマネージャのインスタンス
   */
  getClippingManager() {
    return this._owner;
  }
  /**
   * WebGLレンダリングコンテキストを設定する
   *
   * @param gl WebGLレンダリングコンテキスト
   */
  setGl(gl2) {
    this._owner.setGL(gl2);
  }
  // このマスクを管理しているマネージャのインスタンス
};
var CubismRendererProfile_WebGL = class {
  /**
   * WebGLの有効・無効をセットする
   *
   * @param index 有効・無効にする機能
   * @param enabled trueなら有効にする
   */
  setGlEnable(index, enabled) {
    if (enabled) this.gl.enable(index);
    else this.gl.disable(index);
  }
  /**
   * WebGLのVertex Attribute Array機能の有効・無効をセットする
   *
   * @param   index   有効・無効にする機能
   * @param   enabled trueなら有効にする
   */
  setGlEnableVertexAttribArray(index, enabled) {
    if (enabled) this.gl.enableVertexAttribArray(index);
    else this.gl.disableVertexAttribArray(index);
  }
  /**
   * WebGLのステートを保持する
   */
  save() {
    if (this.gl == null) {
      CubismLogError(
        "'gl' is null. WebGLRenderingContext is required.\nPlease call 'CubimRenderer_WebGL.startUp' function."
      );
      return;
    }
    this._lastArrayBufferBinding = this.gl.getParameter(
      this.gl.ARRAY_BUFFER_BINDING
    );
    this._lastElementArrayBufferBinding = this.gl.getParameter(
      this.gl.ELEMENT_ARRAY_BUFFER_BINDING
    );
    this._lastProgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM);
    this._lastActiveTexture = this.gl.getParameter(this.gl.ACTIVE_TEXTURE);
    this.gl.activeTexture(this.gl.TEXTURE1);
    this._lastTexture1Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    );
    this.gl.activeTexture(this.gl.TEXTURE0);
    this._lastTexture0Binding2D = this.gl.getParameter(
      this.gl.TEXTURE_BINDING_2D
    );
    this._lastVertexAttribArrayEnabled[0] = this.gl.getVertexAttrib(
      0,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    );
    this._lastVertexAttribArrayEnabled[1] = this.gl.getVertexAttrib(
      1,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    );
    this._lastVertexAttribArrayEnabled[2] = this.gl.getVertexAttrib(
      2,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    );
    this._lastVertexAttribArrayEnabled[3] = this.gl.getVertexAttrib(
      3,
      this.gl.VERTEX_ATTRIB_ARRAY_ENABLED
    );
    this._lastScissorTest = this.gl.isEnabled(this.gl.SCISSOR_TEST);
    this._lastStencilTest = this.gl.isEnabled(this.gl.STENCIL_TEST);
    this._lastDepthTest = this.gl.isEnabled(this.gl.DEPTH_TEST);
    this._lastCullFace = this.gl.isEnabled(this.gl.CULL_FACE);
    this._lastBlend = this.gl.isEnabled(this.gl.BLEND);
    this._lastFrontFace = this.gl.getParameter(this.gl.FRONT_FACE);
    this._lastColorMask = this.gl.getParameter(this.gl.COLOR_WRITEMASK);
    this._lastBlending[0] = this.gl.getParameter(this.gl.BLEND_SRC_RGB);
    this._lastBlending[1] = this.gl.getParameter(this.gl.BLEND_DST_RGB);
    this._lastBlending[2] = this.gl.getParameter(this.gl.BLEND_SRC_ALPHA);
    this._lastBlending[3] = this.gl.getParameter(this.gl.BLEND_DST_ALPHA);
  }
  /**
   * 保持したWebGLのステートを復帰させる
   */
  restore() {
    if (this.gl == null) {
      CubismLogError(
        "'gl' is null. WebGLRenderingContext is required.\nPlease call 'CubimRenderer_WebGL.startUp' function."
      );
      return;
    }
    this.gl.useProgram(this._lastProgram);
    this.setGlEnableVertexAttribArray(0, this._lastVertexAttribArrayEnabled[0]);
    this.setGlEnableVertexAttribArray(1, this._lastVertexAttribArrayEnabled[1]);
    this.setGlEnableVertexAttribArray(2, this._lastVertexAttribArrayEnabled[2]);
    this.setGlEnableVertexAttribArray(3, this._lastVertexAttribArrayEnabled[3]);
    this.setGlEnable(this.gl.SCISSOR_TEST, this._lastScissorTest);
    this.setGlEnable(this.gl.STENCIL_TEST, this._lastStencilTest);
    this.setGlEnable(this.gl.DEPTH_TEST, this._lastDepthTest);
    this.setGlEnable(this.gl.CULL_FACE, this._lastCullFace);
    this.setGlEnable(this.gl.BLEND, this._lastBlend);
    this.gl.frontFace(this._lastFrontFace);
    this.gl.colorMask(
      this._lastColorMask[0],
      this._lastColorMask[1],
      this._lastColorMask[2],
      this._lastColorMask[3]
    );
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this._lastArrayBufferBinding);
    this.gl.bindBuffer(
      this.gl.ELEMENT_ARRAY_BUFFER,
      this._lastElementArrayBufferBinding
    );
    this.gl.activeTexture(this.gl.TEXTURE1);
    this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture1Binding2D);
    this.gl.activeTexture(this.gl.TEXTURE0);
    this.gl.bindTexture(this.gl.TEXTURE_2D, this._lastTexture0Binding2D);
    this.gl.activeTexture(this._lastActiveTexture);
    this.gl.blendFuncSeparate(
      this._lastBlending[0],
      this._lastBlending[1],
      this._lastBlending[2],
      this._lastBlending[3]
    );
  }
  /**
   * WebGLレンダリングコンテキストを設定する
   *
   * @param gl WebGLレンダリングコンテキスト
   */
  setGl(gl2) {
    this.gl = gl2;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._lastVertexAttribArrayEnabled = new Array(4);
    this._lastColorMask = new Array(4);
    this._lastBlending = new Array(4);
  }
};
var CubismRenderer_WebGL = class extends CubismRenderer {
  /**
   * レンダラの初期化処理を実行する
   * 引数に渡したモデルからレンダラの初期化処理に必要な情報を取り出すことができる
   * NOTE: WebGLコンテキストが初期化されていない可能性があるため、ここではWebGLコンテキストを使う初期化は行わない。
   *
   * @param model モデルのインスタンス
   * @param maskBufferCount バッファの生成数
   */
  initialize(model, maskBufferCount = 1) {
    if (model.isUsingMasking()) {
      this._drawableClippingManager = new CubismClippingManager_WebGL();
      this._drawableClippingManager.initializeForDrawable(
        model,
        maskBufferCount
      );
    }
    if (model.isUsingMaskingForOffscreen()) {
      this._offscreenClippingManager = new CubismClippingManager_WebGL();
      this._offscreenClippingManager.initializeForOffscreen(
        model,
        maskBufferCount
      );
    }
    updateSize(
      this._sortedObjectsIndexList,
      model.getDrawableCount() + (model.getOffscreenCount ? model.getOffscreenCount() : 0),
      0,
      true
    );
    updateSize(
      this._sortedObjectsTypeList,
      model.getDrawableCount() + (model.getOffscreenCount ? model.getOffscreenCount() : 0),
      0,
      true
    );
    super.initialize(model);
  }
  /**
   * オフスクリーンの親を探して設定する
   *
   * @param model モデルのインスタンス
   * @param offscreenCount オフスクリーンの数
   */
  setupParentOffscreens(model, offscreenCount) {
    let parentOffscreen;
    for (let offscreenIndex = 0; offscreenIndex < offscreenCount; ++offscreenIndex) {
      parentOffscreen = null;
      const ownerIndex = model.getOffscreenOwnerIndices()[offscreenIndex];
      let parentIndex = model.getPartParentPartIndices()[ownerIndex];
      while (parentIndex != NoParentIndex) {
        for (let i = 0; i < offscreenCount; ++i) {
          const ownerIndex2 = model.getOffscreenOwnerIndices()[this._offscreenList[i].getOffscreenIndex()];
          if (ownerIndex2 != parentIndex) {
            continue;
          }
          parentOffscreen = this._offscreenList[i];
          break;
        }
        if (parentOffscreen != null) {
          break;
        }
        parentIndex = model.getPartParentPartIndices()[parentIndex];
      }
      this._offscreenList[offscreenIndex].setParentPartOffscreen(
        parentOffscreen
      );
    }
  }
  /**
   * WebGLテクスチャのバインド処理
   * CubismRendererにテクスチャを設定し、CubismRenderer内でその画像を参照するためのIndex値を戻り値とする
   *
   * @param modelTextureNo セットするモデルテクスチャの番号
   * @param glTextureNo WebGLテクスチャの番号
   */
  bindTexture(modelTextureNo, glTexture) {
    this._textures.set(modelTextureNo, glTexture);
  }
  /**
   * WebGLにバインドされたテクスチャのリストを取得する
   *
   * @return テクスチャのリスト
   */
  getBindedTextures() {
    return this._textures;
  }
  /**
   * クリッピングマスクバッファのサイズを設定する
   * マスク用のFrameBufferを破棄、再作成する為処理コストは高い
   *
   * @param size クリッピングマスクバッファのサイズ
   */
  setClippingMaskBufferSize(size) {
    if (!this._model.isUsingMasking()) {
      return;
    }
    const renderTextureCount = this._drawableClippingManager.getRenderTextureCount();
    this._drawableClippingManager.release();
    this._drawableClippingManager = void 0;
    this._drawableClippingManager = null;
    this._drawableClippingManager = new CubismClippingManager_WebGL();
    this._drawableClippingManager.setClippingMaskBufferSize(size);
    this._drawableClippingManager.initializeForDrawable(
      this.getModel(),
      renderTextureCount
      // インスタンス破棄前に保存したレンダーテクスチャの数
    );
  }
  /**
   * クリッピングマスクバッファのサイズを取得する
   *
   * @return クリッピングマスクバッファのサイズ
   */
  getClippingMaskBufferSize() {
    return this._model.isUsingMasking() ? this._drawableClippingManager.getClippingMaskBufferSize() : s_invalidValue;
  }
  /**
   * ブレンドモード用のフレームバッファを取得する
   *
   * @return ブレンドモード用のフレームバッファ
   */
  getModelRenderTarget(index) {
    return this._modelRenderTargets[index];
  }
  /**
   * レンダーテクスチャの枚数を取得する
   * @return レンダーテクスチャの枚数
   */
  getRenderTextureCount() {
    return this._model.isUsingMasking() ? this._drawableClippingManager.getRenderTextureCount() : s_invalidValue;
  }
  /**
   * コンストラクタ
   */
  constructor(width, height) {
    super(width, height);
    this._clippingContextBufferForMask = null;
    this._clippingContextBufferForDraw = null;
    this._rendererProfile = new CubismRendererProfile_WebGL();
    this._textures = /* @__PURE__ */ new Map();
    this._sortedObjectsIndexList = new Array();
    this._sortedObjectsTypeList = new Array();
    this._bufferData = {
      vertex: WebGLBuffer = null,
      uv: WebGLBuffer = null,
      index: WebGLBuffer = null
    };
    this._modelRenderTargets = new Array();
    this._drawableMasks = new Array();
    this._currentFbo = null;
    this._drawableClippingManager = null;
    this._offscreenClippingManager = null;
    this._offscreenMasks = new Array();
    this._offscreenList = new Array();
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    if (this._drawableClippingManager) {
      this._drawableClippingManager.release();
      this._drawableClippingManager = void 0;
      this._drawableClippingManager = null;
    }
    if (this.gl == null) {
      return;
    }
    this.gl.deleteBuffer(this._bufferData.vertex);
    this._bufferData.vertex = null;
    this.gl.deleteBuffer(this._bufferData.uv);
    this._bufferData.uv = null;
    this.gl.deleteBuffer(this._bufferData.index);
    this._bufferData.index = null;
    this._bufferData = null;
    this._textures = null;
    for (let i = 0; i < this._modelRenderTargets.length; i++) {
      if (this._modelRenderTargets[i] != null && this._modelRenderTargets[i].isValid()) {
        this._modelRenderTargets[i].destroyRenderTarget();
      }
    }
    this._modelRenderTargets.length = 0;
    this._modelRenderTargets = null;
    for (let i = 0; i < this._drawableMasks.length; i++) {
      if (this._drawableMasks[i] != null && this._drawableMasks[i].isValid()) {
        this._drawableMasks[i].destroyRenderTarget();
      }
    }
    this._drawableMasks.length = 0;
    this._drawableMasks = null;
    for (let i = 0; i < this._offscreenMasks.length; i++) {
      if (this._offscreenMasks[i] != null && this._offscreenMasks[i].isValid()) {
        this._offscreenMasks[i].destroyRenderTarget();
      }
    }
    this._offscreenMasks.length = 0;
    this._offscreenMasks = null;
    for (let i = 0; i < this._offscreenList.length; i++) {
      if (this._offscreenList[i] != null && this._offscreenList[i].isValid()) {
        this._offscreenList[i].destroyRenderTarget();
      }
    }
    this._offscreenList.length = 0;
    this._offscreenList = null;
    this._offscreenClippingManager = null;
    this._drawableClippingManager = null;
    this._clippingContextBufferForMask = null;
    this._clippingContextBufferForDraw = null;
    this._rendererProfile = null;
    this._sortedObjectsIndexList = null;
    this._sortedObjectsTypeList = null;
    this._currentFbo = null;
    this._model = null;
    this.gl = null;
  }
  /**
   * Shaderの読み込みを行う
   * @param shaderPath シェーダのパス
   */
  loadShaders(shaderPath = null) {
    if (this.gl == null) {
      CubismLogError(
        "'gl' is null. WebGLRenderingContext is required.\nPlease call 'CubimRenderer_WebGL.startUp' function."
      );
      return;
    }
    if (CubismShaderManager_WebGL.getInstance().getShader(this.gl)._shaderSets.length == 0 || !CubismShaderManager_WebGL.getInstance().getShader(this.gl)._isShaderLoaded) {
      const shader = CubismShaderManager_WebGL.getInstance().getShader(this.gl);
      if (shaderPath != null) {
        shader.setShaderPath(shaderPath);
      }
      shader.generateShaders();
    }
  }
  /**
   * モデルを描画する実際の処理
   * @param shaderPath シェーダのパス
   */
  doDrawModel(shaderPath = null) {
    this.loadShaders(shaderPath);
    this.beforeDrawModelRenderTarget();
    const lastFbo = this.gl.getParameter(
      this.gl.FRAMEBUFFER_BINDING
    );
    const lastViewport = this.gl.getParameter(this.gl.VIEWPORT);
    if (this._drawableClippingManager != null) {
      this.preDraw();
      for (let i = 0; i < this._drawableClippingManager.getRenderTextureCount(); ++i) {
        if (this._drawableMasks[i].getBufferWidth() != this._drawableClippingManager.getClippingMaskBufferSize() || this._drawableMasks[i].getBufferHeight() != this._drawableClippingManager.getClippingMaskBufferSize()) {
          this._drawableMasks[i].createRenderTarget(
            this.gl,
            this._drawableClippingManager.getClippingMaskBufferSize(),
            this._drawableClippingManager.getClippingMaskBufferSize(),
            lastFbo
          );
        }
      }
      if (this.isUsingHighPrecisionMask()) {
        this._drawableClippingManager.setupMatrixForHighPrecision(
          this.getModel(),
          false
        );
      } else {
        this._drawableClippingManager.setupClippingContext(
          this.getModel(),
          this,
          lastFbo,
          lastViewport,
          0 /* DrawableObjectType_Drawable */
        );
      }
    }
    if (this._offscreenClippingManager != null) {
      this.preDraw();
      for (let i = 0; i < this._offscreenClippingManager.getRenderTextureCount(); ++i) {
        if (this._offscreenMasks[i].getBufferWidth() != this._offscreenClippingManager.getClippingMaskBufferSize() || this._offscreenMasks[i].getBufferHeight() != this._offscreenClippingManager.getClippingMaskBufferSize()) {
          this._offscreenMasks[i].createRenderTarget(
            this.gl,
            this._offscreenClippingManager.getClippingMaskBufferSize(),
            this._offscreenClippingManager.getClippingMaskBufferSize(),
            lastFbo
          );
        }
      }
      if (this.isUsingHighPrecisionMask()) {
        this._offscreenClippingManager.setupMatrixForOffscreenHighPrecision(
          this.getModel(),
          false,
          this.getMvpMatrix()
        );
      } else {
        this._offscreenClippingManager.setupClippingContext(
          this.getModel(),
          this,
          lastFbo,
          lastViewport,
          1 /* DrawableObjectType_Offscreen */
        );
      }
    }
    this.preDraw();
    this.drawObjectLoop(lastFbo);
    this.afterDrawModelRenderTarget();
  }
  /**
   * 描画オブジェクトのループ処理を行う。
   *
   * @param lastFbo 前回のフレームバッファ
   */
  drawObjectLoop(lastFbo) {
    const model = this.getModel();
    const drawableCount = model.getDrawableCount();
    const offscreenCount = model.getOffscreenCount();
    const totalCount = drawableCount + offscreenCount;
    const renderOrder = model.getRenderOrders();
    this._currentOffscreen = null;
    this._currentFbo = lastFbo;
    this._modelRootFbo = lastFbo;
    for (let i = 0; i < totalCount; ++i) {
      const order = renderOrder[i];
      if (i < drawableCount) {
        this._sortedObjectsIndexList[order] = i;
        this._sortedObjectsTypeList[order] = 0 /* DrawableObjectType_Drawable */;
      } else if (i < totalCount) {
        this._sortedObjectsIndexList[order] = i - drawableCount;
        this._sortedObjectsTypeList[order] = 1 /* DrawableObjectType_Offscreen */;
      }
    }
    for (let i = 0; i < totalCount; ++i) {
      const objectIndex = this._sortedObjectsIndexList[i];
      const objectType = this._sortedObjectsTypeList[i];
      this.renderObject(objectIndex, objectType);
    }
    while (this._currentOffscreen != null) {
      this.submitDrawToParentOffscreen(
        this._currentOffscreen.getOffscreenIndex(),
        1 /* DrawableObjectType_Offscreen */
      );
    }
  }
  /**
   * 描画オブジェクトを描画する。
   *
   * @param objectIndex 描画対象のオブジェクトのインデックス
   * @param objectType 描画対象のオブジェクトのタイプ
   * @param lastFbo 前回のフレームバッファ
   * @param lastViewport 前回のビューポート
   */
  renderObject(objectIndex, objectType) {
    switch (objectType) {
      case 0 /* DrawableObjectType_Drawable */:
        this.drawDrawable(objectIndex, this._modelRootFbo);
        break;
      case 1 /* DrawableObjectType_Offscreen */:
        this.addOffscreen(objectIndex);
        break;
      default:
        CubismLogError("Unknown object type: " + objectType);
        break;
    }
  }
  /**
   * 描画オブジェクト（アートメッシュ）を描画する。
   *
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  drawDrawable(drawableIndex, rootFbo) {
    if (!this.getModel().getDrawableDynamicFlagIsVisible(drawableIndex)) {
      return;
    }
    this.submitDrawToParentOffscreen(
      drawableIndex,
      0 /* DrawableObjectType_Drawable */
    );
    const clipContext = this._drawableClippingManager != null ? this._drawableClippingManager.getClippingContextListForDraw()[drawableIndex] : null;
    if (clipContext != null && this.isUsingHighPrecisionMask()) {
      if (clipContext._isUsing) {
        this.gl.viewport(
          0,
          0,
          this._drawableClippingManager.getClippingMaskBufferSize(),
          this._drawableClippingManager.getClippingMaskBufferSize()
        );
        this.preDraw();
        this.getDrawableMaskBuffer(clipContext._bufferIndex).beginDraw(
          this._currentFbo
        );
        this.gl.clearColor(1, 1, 1, 1);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
      }
      {
        const clipDrawCount = clipContext._clippingIdCount;
        for (let index = 0; index < clipDrawCount; index++) {
          const clipDrawIndex = clipContext._clippingIdList[index];
          if (!this._model.getDrawableDynamicFlagVertexPositionsDidChange(
            clipDrawIndex
          )) {
            continue;
          }
          this.setIsCulling(
            this._model.getDrawableCulling(clipDrawIndex) != false
          );
          this.setClippingContextBufferForMask(clipContext);
          this.drawMeshWebGL(this._model, clipDrawIndex);
        }
        this.getDrawableMaskBuffer(clipContext._bufferIndex).endDraw();
        this.setClippingContextBufferForMask(null);
        this.gl.viewport(
          0,
          0,
          this._modelRenderTargetWidth,
          this._modelRenderTargetHeight
        );
        this.preDraw();
      }
    }
    this.setClippingContextBufferForDrawable(clipContext);
    this.setIsCulling(this.getModel().getDrawableCulling(drawableIndex));
    this.drawMeshWebGL(this._model, drawableIndex);
  }
  /**
   * 描画オブジェクト（アートメッシュ）を描画する。
   *
   * @param model 描画対象のモデル
   * @param index 描画対象のメッシュのインデックス
   */
  drawMeshWebGL(model, index) {
    if (this.isCulling()) {
      this.gl.enable(this.gl.CULL_FACE);
    } else {
      this.gl.disable(this.gl.CULL_FACE);
    }
    this.gl.frontFace(this.gl.CCW);
    if (this.isGeneratingMask()) {
      CubismShaderManager_WebGL.getInstance().getShader(this.gl).setupShaderProgramForMask(this, model, index);
    } else {
      CubismShaderManager_WebGL.getInstance().getShader(this.gl).setupShaderProgramForDrawable(this, model, index);
    }
    if (!CubismShaderManager_WebGL.getInstance().getShader(this.gl)._isShaderLoaded) {
      return;
    }
    {
      const indexCount = model.getDrawableVertexIndexCount(index);
      this.gl.drawElements(
        this.gl.TRIANGLES,
        indexCount,
        this.gl.UNSIGNED_SHORT,
        0
      );
    }
    this.gl.useProgram(null);
    this.setClippingContextBufferForDrawable(null);
    this.setClippingContextBufferForMask(null);
  }
  /**
   * オフスクリーンを親のオフスクリーンにコピーする。
   *
   * @param objectIndex オブジェクトのインデックス
   * @param objectType  オブジェクトの種類
   */
  submitDrawToParentOffscreen(objectIndex, objectType) {
    if (this._currentOffscreen == null || objectIndex == s_invalidValue) {
      return;
    }
    const currentOwnerIndex = this.getModel().getOffscreenOwnerIndices()[this._currentOffscreen.getOffscreenIndex()];
    if (currentOwnerIndex == s_invalidValue) {
      return;
    }
    let targetParentIndex = NoParentIndex;
    switch (objectType) {
      case 0 /* DrawableObjectType_Drawable */:
        targetParentIndex = this.getModel().getDrawableParentPartIndex(objectIndex);
        break;
      case 1 /* DrawableObjectType_Offscreen */:
        targetParentIndex = this.getModel().getPartParentPartIndices()[this.getModel().getOffscreenOwnerIndices()[objectIndex]];
        break;
      default:
        return;
    }
    while (targetParentIndex != NoParentIndex) {
      if (targetParentIndex == currentOwnerIndex) {
        return;
      }
      targetParentIndex = this.getModel().getPartParentPartIndices()[targetParentIndex];
    }
    this.drawOffscreen(this._currentOffscreen);
    this.submitDrawToParentOffscreen(objectIndex, objectType);
  }
  /**
   * 描画オブジェクト（オフスクリーン）を追加する。
   *
   * @param offscreenIndex オフスクリーンのインデックス
   */
  addOffscreen(offscreenIndex) {
    if (this._currentOffscreen != null && this._currentOffscreen.getOffscreenIndex() != offscreenIndex) {
      let isParent = false;
      const ownerIndex = this.getModel().getOffscreenOwnerIndices()[offscreenIndex];
      let parentIndex = this.getModel().getPartParentPartIndices()[ownerIndex];
      const currentOffscreenIndex = this._currentOffscreen.getOffscreenIndex();
      const currentOffscreenOwnerIndex = this.getModel().getOffscreenOwnerIndices()[currentOffscreenIndex];
      while (parentIndex != NoParentIndex) {
        if (parentIndex == currentOffscreenOwnerIndex) {
          isParent = true;
          break;
        }
        parentIndex = this.getModel().getPartParentPartIndices()[parentIndex];
      }
      if (!isParent) {
        this.submitDrawToParentOffscreen(
          offscreenIndex,
          1 /* DrawableObjectType_Offscreen */
        );
      }
    }
    const offscreen = this._offscreenList[offscreenIndex];
    if (offscreen.getRenderTexture() == null || offscreen.getBufferWidth() != this._modelRenderTargetWidth || offscreen.getBufferHeight() != this._modelRenderTargetHeight || offscreen.getUsingRenderTextureState()) {
      offscreen.setOffscreenRenderTarget(
        this.gl,
        this._modelRenderTargetWidth,
        this._modelRenderTargetHeight,
        this._currentFbo
      );
    } else {
      offscreen.startUsingRenderTexture();
    }
    const oldOffscreen = offscreen.getParentPartOffscreen();
    offscreen.setOldOffscreen(oldOffscreen);
    let oldFBO = null;
    if (oldOffscreen != null) {
      oldFBO = oldOffscreen.getRenderTexture();
    }
    if (oldFBO == null) {
      oldFBO = this._modelRootFbo;
    }
    offscreen.beginDraw(oldFBO);
    this.gl.viewport(
      0,
      0,
      this._modelRenderTargetWidth,
      this._modelRenderTargetHeight
    );
    offscreen.clear(0, 0, 0, 0);
    this._currentOffscreen = offscreen;
    this._currentFbo = offscreen.getRenderTexture();
  }
  /**
   * オフスクリーン描画を行う。
   *
   * @param offscreen オフスクリーンレンダリングターゲット
   */
  drawOffscreen(offscreen) {
    const offscreenIndex = offscreen.getOffscreenIndex();
    const clipContext = this._offscreenClippingManager != null ? this._offscreenClippingManager.getClippingContextListForOffscreen()[offscreenIndex] : null;
    if (clipContext != null && this.isUsingHighPrecisionMask()) {
      if (clipContext._isUsing) {
        this.gl.viewport(
          0,
          0,
          this._offscreenClippingManager.getClippingMaskBufferSize(),
          this._offscreenClippingManager.getClippingMaskBufferSize()
        );
        this.preDraw();
        this.getOffscreenMaskBuffer(clipContext._bufferIndex).beginDraw(
          this._currentFbo
        );
        this.gl.clearColor(1, 1, 1, 1);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
      }
      {
        const clipDrawCount = clipContext._clippingIdCount;
        for (let index = 0; index < clipDrawCount; index++) {
          const clipDrawIndex = clipContext._clippingIdList[index];
          if (!this.getModel().getDrawableDynamicFlagVertexPositionsDidChange(
            clipDrawIndex
          )) {
            continue;
          }
          this.setIsCulling(
            this.getModel().getDrawableCulling(clipDrawIndex) != false
          );
          this.setClippingContextBufferForMask(clipContext);
          this.drawMeshWebGL(this.getModel(), clipDrawIndex);
        }
      }
      {
        this.getOffscreenMaskBuffer(clipContext._bufferIndex).endDraw();
        this.setClippingContextBufferForMask(null);
        this.gl.viewport(
          0,
          0,
          this._modelRenderTargetWidth,
          this._modelRenderTargetHeight
        );
        this.preDraw();
      }
    }
    this.setClippingContextBufferForOffscreen(clipContext);
    this.setIsCulling(this._model.getOffscreenCulling(offscreenIndex) != false);
    this.drawOffscreenWebGL(this.getModel(), offscreen);
  }
  /**
   * オフスクリーン描画のWebGL実装
   *
   * @param model モデル
   * @param index オフスクリーンインデックス
   */
  drawOffscreenWebGL(model, offscreen) {
    if (this.isCulling()) {
      this.gl.enable(this.gl.CULL_FACE);
    } else {
      this.gl.disable(this.gl.CULL_FACE);
    }
    this.gl.frontFace(this.gl.CCW);
    CubismShaderManager_WebGL.getInstance().getShader(this.gl).setupShaderProgramForOffscreen(this, model, offscreen);
    offscreen.endDraw();
    this._currentOffscreen = this._currentOffscreen.getOldOffscreen();
    this._currentFbo = offscreen.getOldFBO();
    if (this._currentFbo == null) {
      this._currentOffscreen = this._modelRenderTargets[0];
      this._currentFbo = this._modelRenderTargets[0].getRenderTexture();
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this._currentFbo);
    }
    {
      const indexBuffer = this.gl.createBuffer();
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      this.gl.bufferData(
        this.gl.ELEMENT_ARRAY_BUFFER,
        s_renderTargetIndexArray,
        this.gl.STATIC_DRAW
      );
      this.gl.drawElements(
        this.gl.TRIANGLES,
        s_renderTargetIndexArray.length,
        this.gl.UNSIGNED_SHORT,
        0
      );
      this.gl.deleteBuffer(indexBuffer);
    }
    offscreen.stopUsingRenderTexture();
    this.gl.useProgram(null);
    this.setClippingContextBufferForMask(null);
    this.setClippingContextBufferForOffscreen(null);
  }
  /**
   * モデル描画直前のレンダラのステートを保持する
   */
  saveProfile() {
    this._rendererProfile.save();
  }
  /**
   * モデル描画直前のレンダラのステートを復帰させる
   */
  restoreProfile() {
    this._rendererProfile.restore();
  }
  /**
   * モデル描画直前のオフスクリーン設定を行う
   */
  beforeDrawModelRenderTarget() {
    if (this._modelRenderTargets.length == 0) {
      return;
    }
    for (let i = 0; i < this._modelRenderTargets.length; ++i) {
      if (this._modelRenderTargets[i].getBufferWidth() != this._modelRenderTargetWidth || this._modelRenderTargets[i].getBufferHeight() != this._modelRenderTargetHeight) {
        this._modelRenderTargets[i].createRenderTarget(
          this.gl,
          this._modelRenderTargetWidth,
          this._modelRenderTargetHeight,
          this._currentFbo
        );
      }
    }
    this._modelRenderTargets[0].beginDraw();
    this._modelRenderTargets[0].clear(0, 0, 0, 0);
  }
  /**
   * モデル描画後のオフスクリーン設定を行う
   */
  afterDrawModelRenderTarget() {
    if (this._modelRenderTargets.length == 0) {
      return;
    }
    this._modelRenderTargets[0].endDraw();
    CubismShaderManager_WebGL.getInstance().getShader(this.gl).setupShaderProgramForOffscreenRenderTarget(this);
    if (CubismShaderManager_WebGL.getInstance().getShader(this.gl)._isShaderLoaded) {
      const indexBuffer = this.gl.createBuffer();
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      this.gl.bufferData(
        this.gl.ELEMENT_ARRAY_BUFFER,
        s_renderTargetIndexArray,
        this.gl.STATIC_DRAW
      );
      this.gl.drawElements(
        this.gl.TRIANGLES,
        s_renderTargetIndexArray.length,
        this.gl.UNSIGNED_SHORT,
        0
      );
      this.gl.deleteBuffer(indexBuffer);
    }
    this.gl.useProgram(null);
  }
  /**
   * オフスクリーンのクリッピングマスクのバッファを取得する
   *
   * @param index オフスクリーンのクリッピングマスクのバッファのインデックス
   *
   * @return オフスクリーンのクリッピングマスクのバッファへのポインタ
   */
  getOffscreenMaskBuffer(index) {
    return this._offscreenMasks[index];
  }
  /**
   * レンダラが保持する静的なリソースを解放する
   * WebGLの静的なシェーダープログラムを解放する
   */
  static doStaticRelease() {
    CubismShaderManager_WebGL.deleteInstance();
  }
  /**
   * レンダーステートを設定する
   *
   * @param fbo アプリケーション側で指定しているフレームバッファ
   * @param viewport ビューポート
   */
  setRenderState(fbo, viewport) {
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, fbo);
    this.gl.viewport(viewport[0], viewport[1], viewport[2], viewport[3]);
    if (this._modelRenderTargetWidth != viewport[2] || this._modelRenderTargetHeight != viewport[3]) {
      this._modelRenderTargetWidth = viewport[2];
      this._modelRenderTargetHeight = viewport[3];
    }
  }
  /**
   * 描画開始時の追加処理
   * モデルを描画する前にクリッピングマスクに必要な処理を実装している
   */
  preDraw() {
    this.gl.disable(this.gl.SCISSOR_TEST);
    this.gl.disable(this.gl.STENCIL_TEST);
    this.gl.disable(this.gl.DEPTH_TEST);
    this.gl.frontFace(this.gl.CW);
    this.gl.enable(this.gl.BLEND);
    this.gl.colorMask(true, true, true, true);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null);
    this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
    if (this.getAnisotropy() > 0 && this._extension) {
      for (let i = 0; i < this._textures.size; ++i) {
        this.gl.bindTexture(this.gl.TEXTURE_2D, this._textures.get(i));
        this.gl.texParameterf(
          this.gl.TEXTURE_2D,
          this._extension.TEXTURE_MAX_ANISOTROPY_EXT,
          this.getAnisotropy()
        );
      }
    }
  }
  /**
   * Drawableのマスク用のオフスクリーンサーフェースを取得する
   *
   * @param index オフスクリーンサーフェースのインデックス
   *
   * @return マスク用のオフスクリーンサーフェース
   */
  getDrawableMaskBuffer(index) {
    return this._drawableMasks[index];
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストをセットする
   */
  setClippingContextBufferForMask(clip) {
    this._clippingContextBufferForMask = clip;
  }
  /**
   * マスクテクスチャに描画するクリッピングコンテキストを取得する
   *
   * @return マスクテクスチャに描画するクリッピングコンテキスト
   */
  getClippingContextBufferForMask() {
    return this._clippingContextBufferForMask;
  }
  /**
   * Drawableの画面上に描画するクリッピングコンテキストをセットする
   *
   * @param clip drawableで画面上に描画するクリッピングコンテキスト
   */
  setClippingContextBufferForDrawable(clip) {
    this._clippingContextBufferForDraw = clip;
  }
  /**
   * Drawableの画面上に描画するクリッピングコンテキストを取得する
   *
   * @return Drawableの画面上に描画するクリッピングコンテキスト
   */
  getClippingContextBufferForDrawable() {
    return this._clippingContextBufferForDraw;
  }
  /**
   * offscreenで画面上に描画するクリッピングコンテキストをセットする。
   *
   * @param clip offscreenで画面上に描画するクリッピングコンテキスト
   */
  setClippingContextBufferForOffscreen(clip) {
    this._clippingContextBufferForOffscreen = clip;
  }
  /**
   * offscreenで画面上に描画するクリッピングコンテキストを取得する。
   *
   * @return offscreenで画面上に描画するクリッピングコンテキスト
   */
  getClippingContextBufferForOffscreen() {
    return this._clippingContextBufferForOffscreen;
  }
  /**
   * マスク生成時かを判定する
   *
   * @return 判定値
   */
  isGeneratingMask() {
    return this.getClippingContextBufferForMask() != null;
  }
  /**
   * glの設定
   */
  startUp(gl2) {
    this.gl = gl2;
    if (this._drawableClippingManager) {
      this._drawableClippingManager.setGL(gl2);
    }
    if (this._offscreenClippingManager) {
      this._offscreenClippingManager.setGL(gl2);
    }
    CubismShaderManager_WebGL.getInstance().setGlContext(gl2);
    this._rendererProfile.setGl(gl2);
    this._extension = this.gl.getExtension("EXT_texture_filter_anisotropic") || this.gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic") || this.gl.getExtension("MOZ_EXT_texture_filter_anisotropic");
    if (this._model.isUsingMasking()) {
      this._drawableMasks.length = this._drawableClippingManager.getRenderTextureCount();
      for (let i = 0; i < this._drawableMasks.length; ++i) {
        const renderTarget = new CubismRenderTarget_WebGL();
        renderTarget.createRenderTarget(
          this.gl,
          this._drawableClippingManager.getClippingMaskBufferSize(),
          this._drawableClippingManager.getClippingMaskBufferSize(),
          this._currentFbo
        );
        this._drawableMasks[i] = renderTarget;
      }
    }
    if (this._model.isBlendModeEnabled()) {
      this._modelRenderTargets.length = 0;
      const createSize = 3;
      this._modelRenderTargets.length = createSize;
      for (let i = 0; i < createSize; ++i) {
        const offscreenRenderTarget = new CubismOffscreenRenderTarget_WebGL();
        offscreenRenderTarget.createRenderTarget(
          this.gl,
          this._modelRenderTargetWidth,
          this._modelRenderTargetHeight,
          this._currentFbo
        );
        this._modelRenderTargets[i] = offscreenRenderTarget;
      }
      if (this._model.isUsingMaskingForOffscreen()) {
        this._offscreenMasks.length = this._offscreenClippingManager.getRenderTextureCount();
        for (let i = 0; i < this._offscreenMasks.length; ++i) {
          const offscreenMask = new CubismRenderTarget_WebGL();
          offscreenMask.createRenderTarget(
            this.gl,
            this._offscreenClippingManager.getClippingMaskBufferSize(),
            this._offscreenClippingManager.getClippingMaskBufferSize(),
            this._currentFbo
          );
          this._offscreenMasks[i] = offscreenMask;
        }
      }
      const offscreenCount = this._model.getOffscreenCount();
      if (offscreenCount > 0) {
        this._offscreenList = new Array(
          offscreenCount
        );
        for (let offscreenIndex = 0; offscreenIndex < offscreenCount; ++offscreenIndex) {
          const offscreenRenderTarget = new CubismOffscreenRenderTarget_WebGL();
          offscreenRenderTarget.setOffscreenIndex(offscreenIndex);
          this._offscreenList[offscreenIndex] = offscreenRenderTarget;
        }
        this.setupParentOffscreens(this._model, offscreenCount);
      }
    }
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, this._currentFbo);
  }
  // webglコンテキスト
};
CubismRenderer.staticRelease = () => {
  CubismRenderer_WebGL.doStaticRelease();
};
var Live2DCubismFramework31;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismClippingContext = CubismClippingContext_WebGL;
  Live2DCubismFramework36.CubismClippingManager_WebGL = CubismClippingManager_WebGL;
  Live2DCubismFramework36.CubismRenderer_WebGL = CubismRenderer_WebGL;
})(Live2DCubismFramework31 || (Live2DCubismFramework31 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismmoc.ts
var CubismMoc = class _CubismMoc {
  /**
   * Mocデータの作成
   */
  static create(mocBytes, shouldCheckMocConsistency) {
    let cubismMoc = null;
    if (shouldCheckMocConsistency) {
      const consistency = this.hasMocConsistency(mocBytes);
      if (!consistency) {
        CubismLogError(`Inconsistent MOC3.`);
        return cubismMoc;
      }
    }
    const moc = Live2DCubismCore.Moc.fromArrayBuffer(mocBytes);
    if (moc) {
      cubismMoc = new _CubismMoc(moc);
      cubismMoc._mocVersion = Live2DCubismCore.Version.csmGetMocVersion(mocBytes);
    }
    return cubismMoc;
  }
  /**
   * Mocデータを削除
   *
   * Mocデータを削除する
   */
  static delete(moc) {
    moc._moc._release();
    moc._moc = null;
    moc = null;
  }
  /**
   * モデルを作成する
   *
   * @return Mocデータから作成されたモデル
   */
  createModel() {
    let cubismModel = null;
    const model = Live2DCubismCore.Model.fromMoc(
      this._moc
    );
    if (model) {
      cubismModel = new CubismModel(model);
      cubismModel.initialize();
      ++this._modelCount;
    }
    return cubismModel;
  }
  /**
   * モデルを削除する
   */
  deleteModel(model) {
    if (model != null) {
      model.release();
      model = null;
      --this._modelCount;
    }
  }
  /**
   * コンストラクタ
   */
  constructor(moc) {
    this._moc = moc;
    this._modelCount = 0;
    this._mocVersion = 0;
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    CSM_ASSERT(this._modelCount == 0);
    this._moc._release();
    this._moc = null;
  }
  /**
   * 最新の.moc3 Versionを取得
   */
  getLatestMocVersion() {
    return Live2DCubismCore.Version.csmGetLatestMocVersion();
  }
  /**
   * 読み込んだモデルの.moc3 Versionを取得
   */
  getMocVersion() {
    return this._mocVersion;
  }
  /**
   * Mocファイルのbufferから.moc3 Versionを取得
   * @param mocBytes Mocファイルのバイト配列
   * @returns .moc3 Version番号
   */
  static getMocVersionFromBuffer(mocBytes) {
    return Live2DCubismCore.Version.csmGetMocVersion(mocBytes);
  }
  /**
   * .moc3 の整合性を検証する
   */
  static hasMocConsistency(mocBytes) {
    const isConsistent = Live2DCubismCore.Moc.prototype.hasMocConsistency(mocBytes);
    return isConsistent === 1 ? true : false;
  }
  // 読み込んだモデルの.moc3 Version
};
var Live2DCubismFramework32;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismMoc = CubismMoc;
})(Live2DCubismFramework32 || (Live2DCubismFramework32 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismmodeluserdatajson.ts
var Meta3 = "Meta";
var UserDataCount2 = "UserDataCount";
var TotalUserDataSize2 = "TotalUserDataSize";
var UserData2 = "UserData";
var Target2 = "Target";
var Id4 = "Id";
var Value6 = "Value";
var CubismModelUserDataJson = class {
  /**
   * コンストラクタ
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   */
  constructor(buffer2, size) {
    this._json = CubismJson.create(buffer2, size);
  }
  /**
   * デストラクタ相当の処理
   */
  release() {
    CubismJson.delete(this._json);
  }
  /**
   * ユーザーデータ個数の取得
   * @return ユーザーデータの個数
   */
  getUserDataCount() {
    return this._json.getRoot().getValueByString(Meta3).getValueByString(UserDataCount2).toInt();
  }
  /**
   * ユーザーデータ総文字列数の取得
   *
   * @return ユーザーデータ総文字列数
   */
  getTotalUserDataSize() {
    return this._json.getRoot().getValueByString(Meta3).getValueByString(TotalUserDataSize2).toInt();
  }
  /**
   * ユーザーデータのタイプの取得
   *
   * @return ユーザーデータのタイプ
   */
  getUserDataTargetType(i) {
    return this._json.getRoot().getValueByString(UserData2).getValueByIndex(i).getValueByString(Target2).getRawString();
  }
  /**
   * ユーザーデータのターゲットIDの取得
   *
   * @param i インデックス
   * @return ユーザーデータターゲットID
   */
  getUserDataId(i) {
    return CubismFramework.getIdManager().getId(
      this._json.getRoot().getValueByString(UserData2).getValueByIndex(i).getValueByString(Id4).getRawString()
    );
  }
  /**
   * ユーザーデータの文字列の取得
   *
   * @param i インデックス
   * @return ユーザーデータ
   */
  getUserDataValue(i) {
    return this._json.getRoot().getValueByString(UserData2).getValueByIndex(i).getValueByString(Value6).getRawString();
  }
};
var Live2DCubismFramework33;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismModelUserDataJson = CubismModelUserDataJson;
})(Live2DCubismFramework33 || (Live2DCubismFramework33 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismmodeluserdata.ts
var ArtMesh = "ArtMesh";
var CubismModelUserDataNode = class {
  // ユーザーデータ
};
var CubismModelUserData = class _CubismModelUserData {
  /**
   * インスタンスの作成
   *
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   * @return 作成されたインスタンス
   */
  static create(buffer2, size) {
    const ret = new _CubismModelUserData();
    ret.parseUserData(buffer2, size);
    return ret;
  }
  /**
   * インスタンスを破棄する
   *
   * @param modelUserData 破棄するインスタンス
   */
  static delete(modelUserData) {
    if (modelUserData != null) {
      modelUserData.release();
      modelUserData = null;
    }
  }
  /**
   * ArtMeshのユーザーデータのリストの取得
   *
   * @return ユーザーデータリスト
   */
  getArtMeshUserDatas() {
    return this._artMeshUserDataNode;
  }
  /**
   * userdata3.jsonのパース
   *
   * @param buffer    userdata3.jsonが読み込まれているバッファ
   * @param size      バッファのサイズ
   */
  parseUserData(buffer2, size) {
    let json = new CubismModelUserDataJson(
      buffer2,
      size
    );
    if (!json) {
      json.release();
      json = void 0;
      return;
    }
    const typeOfArtMesh = CubismFramework.getIdManager().getId(ArtMesh);
    const nodeCount = json.getUserDataCount();
    let dstIndex = this._userDataNodes.length;
    this._userDataNodes.length = nodeCount;
    for (let i = 0; i < nodeCount; i++) {
      const addNode = new CubismModelUserDataNode();
      addNode.targetId = json.getUserDataId(i);
      addNode.targetType = CubismFramework.getIdManager().getId(
        json.getUserDataTargetType(i)
      );
      addNode.value = json.getUserDataValue(i);
      this._userDataNodes[dstIndex++] = addNode;
      if (addNode.targetType == typeOfArtMesh) {
        this._artMeshUserDataNode.push(addNode);
      }
    }
    json.release();
    json = void 0;
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._userDataNodes = new Array();
    this._artMeshUserDataNode = new Array();
  }
  /**
   * デストラクタ相当の処理
   *
   * ユーザーデータ構造体配列を解放する
   */
  release() {
    for (let i = 0; i < this._userDataNodes.length; ++i) {
      this._userDataNodes[i] = null;
    }
    this._userDataNodes = null;
  }
  // 閲覧リストの保持
};
var Live2DCubismFramework34;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismModelUserData = CubismModelUserData;
  Live2DCubismFramework36.CubismModelUserDataNode = CubismModelUserDataNode;
})(Live2DCubismFramework34 || (Live2DCubismFramework34 = {}));

// ../../../../production/formal_v001/runtime_host_v001/dependencies/CubismSdkForWeb-5-r.5/Framework/src/model/cubismusermodel.ts
var CubismUserModel = class _CubismUserModel {
  /**
   * 初期化状態の取得
   *
   * 初期化されている状態か？
   *
   * @return true     初期化されている
   * @return false    初期化されていない
   */
  isInitialized() {
    return this._initialized;
  }
  /**
   * 初期化状態の設定
   *
   * 初期化状態を設定する。
   *
   * @param v 初期化状態
   */
  setInitialized(v) {
    this._initialized = v;
  }
  /**
   * 更新状態の取得
   *
   * 更新されている状態か？
   *
   * @return true     更新されている
   * @return false    更新されていない
   */
  isUpdating() {
    return this._updating;
  }
  /**
   * 更新状態の設定
   *
   * 更新状態を設定する
   *
   * @param v 更新状態
   */
  setUpdating(v) {
    this._updating = v;
  }
  /**
   * マウスドラッグ情報の設定
   *
   * @param ドラッグしているカーソルのX位置
   * @param ドラッグしているカーソルのY位置
   */
  setDragging(x, y) {
    this._dragManager.set(x, y);
  }
  /**
   * モデル行列を取得する
   * @return モデル行列
   */
  getModelMatrix() {
    return this._modelMatrix;
  }
  /**
   * モデルを描画したバッファを設定する
   *
   * @param width モデルを描画したバッファの幅
   * @param height モデルを描画したバッファの高さ
   */
  setRenderTargetSize(width, height) {
    if (this._renderer) {
      this._renderer.setRenderTargetSize(width, height);
    }
  }
  /**
   * 不透明度の設定
   *
   * @param a 不透明度
   */
  setOpacity(a) {
    this._opacity = a;
  }
  /**
   * 不透明度の取得
   *
   * @return 不透明度
   */
  getOpacity() {
    return this._opacity;
  }
  /**
   * モデルデータを読み込む
   *
   * @param buffer    moc3ファイルが読み込まれているバッファ
   */
  loadModel(buffer2, shouldCheckMocConsistency = false) {
    this._moc = CubismMoc.create(buffer2, shouldCheckMocConsistency);
    if (this._moc == null) {
      CubismLogError("Failed to CubismMoc.create().");
      return;
    }
    this._model = this._moc.createModel();
    if (this._model == null) {
      CubismLogError("Failed to CreateModel().");
      return;
    }
    this._model.saveParameters();
    this._modelMatrix = new CubismModelMatrix(
      this._model.getCanvasWidth(),
      this._model.getCanvasHeight()
    );
  }
  /**
   * モーションデータを読み込む
   * @param buffer motion3.jsonファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param name モーションの名前
   * @param onFinishedMotionHandler モーション再生終了時に呼び出されるコールバック関数
   * @param onBeganMotionHandler モーション再生開始時に呼び出されるコールバック関数
   * @param modelSetting モデル設定
   * @param group モーショングループ名
   * @param index モーションインデックス
   * @param shouldCheckMotionConsistency motion3.json整合性チェックするかどうか
   * @return モーションクラス
   */
  loadMotion(buffer2, size, name, onFinishedMotionHandler, onBeganMotionHandler, modelSetting, group, index, shouldCheckMotionConsistency = false) {
    if (buffer2 == null || size == 0) {
      CubismLogError("Failed to loadMotion().");
      return null;
    }
    const motion = CubismMotion.create(
      buffer2,
      size,
      onFinishedMotionHandler,
      onBeganMotionHandler,
      shouldCheckMotionConsistency
    );
    if (motion == null) {
      CubismLogError(`Failed to create motion from buffer in LoadMotion()`);
      return null;
    }
    if (modelSetting) {
      const fadeInTime = modelSetting.getMotionFadeInTimeValue(
        group,
        index
      );
      if (fadeInTime >= 0) {
        motion.setFadeInTime(fadeInTime);
      }
      const fadeOutTime = modelSetting.getMotionFadeOutTimeValue(group, index);
      if (fadeOutTime >= 0) {
        motion.setFadeOutTime(fadeOutTime);
      }
    }
    return motion;
  }
  /**
   * 表情データの読み込み
   * @param buffer expファイルが読み込まれているバッファ
   * @param size バッファのサイズ
   * @param name 表情の名前
   */
  loadExpression(buffer2, size, name) {
    if (buffer2 == null || size == 0) {
      CubismLogError("Failed to loadExpression().");
      return null;
    }
    return CubismExpressionMotion.create(buffer2, size);
  }
  /**
   * ポーズデータの読み込み
   * @param buffer pose3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  loadPose(buffer2, size) {
    if (buffer2 == null || size == 0) {
      CubismLogError("Failed to loadPose().");
      return;
    }
    this._pose = CubismPose.create(buffer2, size);
  }
  /**
   * モデルに付属するユーザーデータを読み込む
   * @param buffer userdata3.jsonが読み込まれているバッファ
   * @param size バッファのサイズ
   */
  loadUserData(buffer2, size) {
    if (buffer2 == null || size == 0) {
      CubismLogError("Failed to loadUserData().");
      return;
    }
    this._modelUserData = CubismModelUserData.create(buffer2, size);
  }
  /**
   * 物理演算データの読み込み
   * @param buffer  physics3.jsonが読み込まれているバッファ
   * @param size    バッファのサイズ
   */
  loadPhysics(buffer2, size) {
    if (buffer2 == null || size == 0) {
      CubismLogError("Failed to loadPhysics().");
      return;
    }
    this._physics = CubismPhysics.create(buffer2, size);
  }
  /**
   * 当たり判定の取得
   * @param drawableId 検証したいDrawableのID
   * @param pointX X位置
   * @param pointY Y位置
   * @return true ヒットしている
   * @return false ヒットしていない
   */
  isHit(drawableId, pointX, pointY) {
    const drawIndex = this._model.getDrawableIndex(drawableId);
    if (drawIndex < 0) {
      return false;
    }
    const count = this._model.getDrawableVertexCount(drawIndex);
    const vertices = this._model.getDrawableVertices(drawIndex);
    let left = vertices[0];
    let right = vertices[0];
    let top = vertices[1];
    let bottom = vertices[1];
    for (let j = 1; j < count; ++j) {
      const x = vertices[Constant.vertexOffset + j * Constant.vertexStep];
      const y = vertices[Constant.vertexOffset + j * Constant.vertexStep + 1];
      if (x < left) {
        left = x;
      }
      if (x > right) {
        right = x;
      }
      if (y < top) {
        top = y;
      }
      if (y > bottom) {
        bottom = y;
      }
    }
    const tx = this._modelMatrix.invertTransformX(pointX);
    const ty = this._modelMatrix.invertTransformY(pointY);
    return left <= tx && tx <= right && top <= ty && ty <= bottom;
  }
  /**
   * モデルの取得
   * @return モデル
   */
  getModel() {
    return this._model;
  }
  /**
   * 読み込めないMocファイルの.moc3 Versionを取得
   * @param mocBytes 読み込めないMocファイルのバイト配列
   * @returns .moc3 Version番号
   */
  getMocVersionFromBuffer(mocBytes) {
    return CubismMoc.getMocVersionFromBuffer(mocBytes);
  }
  /**
   * レンダラの取得
   * @return レンダラ
   */
  getRenderer() {
    return this._renderer;
  }
  /**
   * レンダラを作成して初期化を実行する
   * @param width レンダリングする幅
   * @param height レンダリングする高さ
   * @param maskBufferCount バッファの生成数
   */
  createRenderer(width, height, maskBufferCount = 1) {
    if (this._renderer) {
      this.deleteRenderer();
    }
    this._renderer = new CubismRenderer_WebGL(width, height);
    this._renderer.initialize(this._model, maskBufferCount);
  }
  /**
   * レンダラの解放
   */
  deleteRenderer() {
    if (this._renderer != null) {
      this._renderer.release();
      this._renderer = null;
    }
  }
  /**
   * イベント発火時の標準処理
   *
   * Eventが再生処理時にあった場合の処理をする。
   * 継承で上書きすることを想定している。
   * 上書きしない場合はログ出力をする。
   *
   * @param eventValue 発火したイベントの文字列データ
   */
  motionEventFired(eventValue) {
    CubismLogInfo("{0}", eventValue);
  }
  /**
   * イベント用のコールバック
   *
   * CubismMotionQueueManagerにイベント用に登録するためのCallback。
   * CubismUserModelの継承先のEventFiredを呼ぶ。
   *
   * @param caller 発火したイベントを管理していたモーションマネージャー、比較用
   * @param eventValue 発火したイベントの文字列データ
   * @param customData CubismUserModelを継承したインスタンスを想定
   */
  static cubismDefaultMotionEventCallback(caller, eventValue, customData) {
    const model = customData;
    if (model != null) {
      model.motionEventFired(eventValue);
    }
  }
  /**
   * コンストラクタ
   */
  constructor() {
    this._moc = null;
    this._model = null;
    this._motionManager = null;
    this._expressionManager = null;
    this._eyeBlink = null;
    this._breath = null;
    this._modelMatrix = null;
    this._pose = null;
    this._dragManager = null;
    this._physics = null;
    this._modelUserData = null;
    this._initialized = false;
    this._updating = false;
    this._opacity = 1;
    this._mocConsistency = false;
    this._debugMode = false;
    this._renderer = null;
    this._motionManager = new CubismMotionManager();
    this._motionManager.setEventCallback(
      _CubismUserModel.cubismDefaultMotionEventCallback,
      this
    );
    this._expressionManager = new CubismExpressionMotionManager();
    this._dragManager = new CubismTargetPoint();
  }
  /**
   * デストラクタに相当する処理
   */
  release() {
    if (this._motionManager != null) {
      this._motionManager.release();
      this._motionManager = null;
    }
    if (this._expressionManager != null) {
      this._expressionManager.release();
      this._expressionManager = null;
    }
    if (this._moc != null) {
      this._moc.deleteModel(this._model);
      this._moc.release();
      this._moc = null;
    }
    this._modelMatrix = null;
    CubismPose.delete(this._pose);
    CubismEyeBlink.delete(this._eyeBlink);
    CubismBreath.delete(this._breath);
    this._dragManager = null;
    CubismPhysics.delete(this._physics);
    CubismModelUserData.delete(this._modelUserData);
    this.deleteRenderer();
  }
  // レンダラ
};
var Live2DCubismFramework35;
((Live2DCubismFramework36) => {
  Live2DCubismFramework36.CubismUserModel = CubismUserModel;
})(Live2DCubismFramework35 || (Live2DCubismFramework35 = {}));

// angry-eye-transition.js
function createAngryEyeTransition({ closeSeconds = 0.1, closedSeconds = 0.1, openSeconds = 0.14, settleSeconds = 0.45 } = {}) {
  const reopen = closeSeconds + closedSeconds, openEnd = reopen + openSeconds;
  if (![closeSeconds, closedSeconds, openSeconds, settleSeconds].every((v) => Number.isFinite(v) && v > 0) || settleSeconds < openEnd) throw Error("Invalid eye handover timing");
  const switchAt = closeSeconds + closedSeconds / 2;
  const smooth2 = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  let active = null;
  function request({ previous, name, fromFocus, toFocus }) {
    if (previous !== "angry" && name !== "angry" && !active) return false;
    if (!Number.isFinite(fromFocus) || !Number.isFinite(toFocus)) throw Error("Invalid eye branch");
    const startCap = active?.cap ?? 1;
    active = { elapsed: 0, fromFocus, toFocus, startCap, cap: startCap, switched: false, initialized: false };
    return true;
  }
  function apply(dt, pose) {
    if (!Number.isFinite(dt) || dt < 0) throw Error("Invalid eye handover time");
    if (!active) return null;
    if (active.initialized) active.elapsed += dt;
    else active.initialized = true;
    const t = active.elapsed;
    active.cap = t < closeSeconds ? active.startCap * (1 - smooth2(t / closeSeconds)) : t < reopen ? 0 : smooth2((t - reopen) / openSeconds);
    active.switched = t >= switchAt;
    const result = { focus: active.switched ? active.toFocus : active.fromFocus, left: pose.left * active.cap, right: pose.right * active.cap };
    if (t >= settleSeconds) active = null;
    return result;
  }
  return { request, apply, get state() {
    return active ? { ...active } : null;
  } };
}

// mouth-handover.js
function createMouthHandover(model) {
  const enabled = Array.from({ length: model.getParameterCount() }, (_, index) => model.getParameterId(index).getString()).includes("ParamMouthOwn");
  const groups = /* @__PURE__ */ new Map();
  if (enabled) for (let index = 0; index < model.getDrawableCount(); index++) {
    const id = model.getDrawableId(index).getString();
    const match = /^ArtMesh_(.+)_(cavity|tongue|teeth|upperLip|lowerLip|mouth|lip)$/.exec(id);
    const group = id === "ArtMesh_mouth" ? "neutral" : match?.[1];
    if (!group) continue;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(index);
  }
  let remaining = 0, current = "neutral", selected = null, saved = [];
  const hasP1 = groups.has("surprised") && Array.from({ length: model.getParameterCount() }, (_, i) => model.getParameterId(i).getString()).includes("ParamSpeechEngage");
  const own = (name) => name === "angry" || name === "laugh" || hasP1 && (name === "surprised" || name === "cry");
  function restore() {
    const draw = model._model.drawables;
    for (const [index, opacity2, flags] of saved) {
      draw.opacities[index] = opacity2;
      draw.dynamicFlags[index] = flags;
    }
    saved = [];
  }
  function request(previous, name) {
    current = name;
    if (own(previous) || own(name)) remaining = 0.65;
  }
  function apply(dt, singing) {
    const active = enabled && !singing && (own(current) || remaining > 0);
    remaining = Math.max(0, remaining - dt);
    model.__mouthMaterialHandoff = { active, selected: null };
    if (!active) return;
    const draw = model._model.drawables;
    let winner = null, weight = 0;
    for (const [name, indices] of groups) {
      let value = 0;
      for (const index of indices)
        if (draw.dynamicFlags[index] & 1) value = Math.max(value, draw.opacities[index]);
      if (value > weight + 1e-6 || Math.abs(value - weight) <= 1e-6 && name === selected) {
        winner = name;
        weight = value;
      }
    }
    if (!winner || weight < 1e-6) return;
    selected = winner;
    for (const [name, indices] of groups) for (const index of indices) {
      saved.push([index, draw.opacities[index], draw.dynamicFlags[index]]);
      if (name === winner) {
        draw.opacities[index] = Math.min(1, draw.opacities[index] / weight);
        if (draw.opacities[index] > 1e-6) draw.dynamicFlags[index] |= 1 | 2;
      } else {
        draw.opacities[index] = 0;
        draw.dynamicFlags[index] &= ~1;
      }
    }
    model.__mouthMaterialHandoff = { active: true, selected };
  }
  return { request, restore, apply };
}

// emotion-controller.js
function createEmotionController({ model, contract: contract2, manager, motions, onChange = () => {
} }) {
  const mouthHandover = createMouthHandover(model);
  const entries = new Map(contract2.expressions.map((e) => [e.name, e]));
  const handover = contract2.angryEyeTransition ? createAngryEyeTransition(contract2.angryEyeTransition) : null;
  const eyeIndices = handover ? Object.fromEntries(Array.from({ length: model.getParameterCount() }, (_, i) => [model.getParameterId(i).getString(), i])) : null;
  const read = (id) => model.getParameterValueByIndex(eyeIndices[id]);
  const write = (id, v) => model.setParameterValueByIndex(eyeIndices[id], v);
  if (handover) {
    for (const id of ["ParamAngryFocus", "ParamEyeLOpen", "ParamEyeROpen"]) if (!Number.isInteger(eyeIndices[id])) throw Error("Missing eye handover parameter " + id);
  }
  let current = "neutral", rest = 0, target = 0;
  function setEmotion(tag) {
    if (typeof tag !== "string") return { accepted: false, reason: "invalid-emotion" };
    const name = /^<E:([a-z_]+)>$/.exec(tag)?.[1] ?? tag;
    if (!entries.has(name)) return { accepted: false, reason: "unknown-emotion", tag };
    if (name === current && started) return { accepted: true, name, restarted: false };
    const previous = current;
    mouthHandover.request(previous, name);
    handover?.request({ previous, name, fromFocus: read("ParamAngryFocus"), toFocus: entries.get(name).parameters?.ParamAngryFocus ?? 0 });
    current = name;
    target = entries.get(name).restMouthOpen;
    manager.startMotion(motions.get(name), false);
    started = true;
    onChange({ previous, name });
    return { accepted: true, name, restarted: true };
  }
  let started = false;
  setEmotion("neutral");
  return { restoreMouthLayers: () => mouthHandover.restore(), finishMouthLayers: (dt, singing) => mouthHandover.apply(dt, singing), setEmotion, reset: () => setEmotion("neutral"), update(dt) {
    rest += (target - rest) * (1 - Math.exp(-dt / 0.1));
    manager.updateMotion(model, dt);
    if (handover) {
      const pose = handover.apply(dt, { focus: read("ParamAngryFocus"), left: read("ParamEyeLOpen"), right: read("ParamEyeROpen") });
      if (pose) {
        write("ParamAngryFocus", pose.focus);
        write("ParamEyeLOpen", pose.left);
        write("ParamEyeROpen", pose.right);
      }
    }
  }, get eyeTransitionState() {
    return handover?.state ?? null;
  }, get restMouthOpen() {
    return rest;
  }, get name() {
    return current;
  }, get entry() {
    return entries.get(current);
  } };
}

// thought-controller.js
function createThoughtController({ model, manager, motion, exitFade = 0.35 }) {
  let starts = 0, elapsed = 0, ending = false;
  return {
    start() {
      manager.startMotionPriority(motion, false, 2);
      starts++;
      elapsed = 0;
      ending = false;
    },
    cancel() {
      if (manager.isFinished()) return;
      for (const entry of manager.getCubismMotionQueueEntries()) if (entry && !entry.isFinished()) entry.setFadeOut(exitFade);
      ending = true;
    },
    update(dt) {
      if (!manager.isFinished()) elapsed += dt;
      manager.updateMotion(model, dt);
    },
    get state() {
      return { running: !manager.isFinished(), starts, elapsed, ending };
    }
  };
}

// frame-driver.js
function createFrameDriver({ resetBase, updateMotion: updateMotion2, updatePhysics, stabilizePhysics, physicsStep = 1 / 120, maxCatchUp = 0.25 }) {
  if (!(physicsStep > 0 && Number.isFinite(physicsStep) && maxCatchUp >= physicsStep && Number.isFinite(maxCatchUp))) throw Error("Invalid physics timing");
  return function advance2(dt) {
    if (!Number.isFinite(dt) || dt < 0) throw Error("dt must be finite and nonnegative");
    const skipped = Math.max(0, dt - maxCatchUp);
    let remaining = dt - skipped, count = 0, maxStep = 0;
    if (skipped > 0) {
      resetBase();
      updateMotion2(skipped);
      stabilizePhysics();
    }
    while (remaining > 1e-12) {
      const step = Math.min(physicsStep, remaining);
      resetBase();
      updateMotion2(step);
      updatePhysics(step);
      remaining = Math.max(0, remaining - step);
      count++;
      maxStep = Math.max(maxStep, step);
    }
    if (dt === 0) {
      resetBase();
      updateMotion2(0);
    }
    return { animationSeconds: dt, physicsSeconds: dt - skipped, skippedPhysicsSeconds: skipped, physicsSteps: count, maxPhysicsStep: maxStep };
  };
}

// frame-limiter.js
function createFrameLimiter(fps = 30, hiddenFps = 5) {
  const visibleRate = Math.max(15, Math.min(60, Number(fps) || 30));
  const hiddenRate = Math.max(1, Math.min(15, Number(hiddenFps) || 5));
  let last2 = -Infinity;
  return {
    fps: visibleRate,
    hiddenFps: hiddenRate,
    due(now, visible) {
      const interval = 1e3 / (visible ? visibleRate : hiddenRate);
      if (now - last2 < interval - 0.5) return false;
      last2 = now;
      return true;
    }
  };
}

// singing-controller.js
function createSingingController({ model, manager, createMotion, contract: contract2, motionData, getId }) {
  const ids = contract2.drivenParameters;
  const arm = "ParamArmAction", mic = "ParamMicrophone", grip = "ParamSingingGrip";
  const curtainOffset = 2.4, soloRelease = 5.4, soloRest = -7;
  const smooth2 = (value) => {
    const u = Math.max(0, Math.min(1, value));
    return u * u * (3 - 2 * u);
  };
  const get2 = (id) => model.getParameterValueById(getId(id));
  const set2 = (id, v) => model.setParameterValueById(getId(id), v);
  const snapshot = () => Object.fromEntries(ids.map((id) => [id, get2(id)]));
  let state2 = "idle", elapsed = 0, loopElapsed = 0, duration = 16, restore = { ...contract2.restPose }, active = null, lastDrivenPose = null;
  let piece = null, finishAfterEnter = false, clipSeconds = 0, lead = 0;
  const log = [];
  function setState(next) {
    state2 = next;
    elapsed = 0;
    log.push({ state: next });
  }
  function begin(doc, loop = false, offset = 0) {
    clipSeconds = doc.Meta.Duration - offset;
    manager.stopAllMotions();
    active = createMotion(doc);
    active.setLoop(loop);
    active.setOffsetTime(offset);
    active.setFadeInTime(0);
    active.setFadeOutTime(0);
    active.setEffectIds([], []);
    manager.startMotionPriority(active, false, 3);
    manager.updateMotion(model, 0);
  }
  function transition(template, from, to, entering, kind = null, offset = 0) {
    const doc = JSON.parse(JSON.stringify(template)), D = doc.Meta.Duration;
    if (contract2.stagePerformance === 82 || kind) {
      const solo = kind === "solo_line" || kind === "solo_release";
      const tail = solo && Math.abs(to[arm]) > 1e-3 ? 0.22 : 0;
      const head = kind === "solo_line" ? tail : 0;
      for (const curve of doc.Curves) {
        let joined = function(time, value) {
          if (solo && id === arm) {
            if (kind === "solo_release" && value <= soloRest)
              return soloRest + (start2 - soloRest) * (value - soloRest) / (first - soloRest);
            return value;
          }
          if (!entering && (id === arm || id === mic || id === grip) && first !== last2)
            return end + (start2 - end) * (value - last2) / (first - last2);
          if (kind) {
            const joinIn = kind === "curtain" ? id === "ParamAngleY" ? 1.1 : 3.6 : 0.8;
            const joinOut = kind === "curtain" ? 2 : 0.8;
            return value + (start2 - first) * (1 - smooth2((time - offset) / joinIn)) + (end - last2) * smooth2((time - D + joinOut) / joinOut);
          }
          const u = time / D, weight = u * u * (3 - 2 * u);
          return value + (start2 - first) * (1 - weight) + (end - last2) * weight;
        };
        const a = curve.Segments, id = curve.Id, first = a[1 + 3 * Math.round(offset * doc.Meta.Fps)], last2 = a[a.length - 1];
        const start2 = from[id] ?? first, end = to[id] ?? last2;
        if (!offset) a[1] = joined(0, a[1]);
        for (let j = 2; j < a.length; j += 3) {
          if (a[j] !== 0 && !(solo && a[j] === 2)) throw Error("Stage transition expects linear or stepped keys");
          if (a[j + 1] >= offset) a[j + 2] = joined(a[j + 1], a[j + 2]);
          a[j + 1] += head;
        }
        if (head) {
          a[0] = head;
          a.unshift(0, start2, 0);
        }
        if (tail) a.push(0, D + head + tail, end);
      }
      doc.Meta.Duration += head + tail;
      doc.Meta.TotalSegmentCount += (Number(!!head) + Number(!!tail)) * doc.Curves.length;
      doc.Meta.TotalPointCount += (Number(!!head) + Number(!!tail)) * doc.Curves.length;
      return doc;
    }
    for (const c of doc.Curves) {
      const k = c.Id, steps = Math.round(D * 30), v0 = from[k] ?? 0, v1 = to[k] ?? 0;
      c.Segments = [0, k === "ParamMicrophone" ? 0 : v0];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        let u = t * t * (3 - 2 * t);
        if (k === "ParamArmAction" || k === "ParamSingingGrip") {
          const time = t * D;
          let s = entering ? k === "ParamArmAction" ? time / 2.6 : (time - 2.4) / 1.8 : k === "ParamSingingGrip" ? time / 1.8 : (time - 1.8) / 2.4;
          s = Math.max(0, Math.min(1, s));
          u = s * s * (3 - 2 * s);
        }
        if (entering && (k === "ParamMouthForm" || k === "ParamMouthOpenY")) {
          let s = Math.max(0, Math.min(1, (t * D - 2.6) / (D - 2.6)));
          u = s * s * (3 - 2 * s);
        }
        c.Segments.push(k === "ParamMicrophone" ? 2 : 0, D * t, k === "ParamMicrophone" ? 0 : v0 + (v1 - v0) * u);
      }
    }
    return doc;
  }
  function prepare() {
    restore = snapshot();
    restore[mic] = 0;
    lastDrivenPose = { ...restore };
    loopElapsed = 0;
  }
  function start(seconds = 16) {
    if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 1 || seconds > 300) throw Error("durationSeconds must be 1..300");
    if (state2 !== "idle") return { action: "sing", state: state2, accepted: false, reason: "busy", queued: false, alreadyRunning: true };
    prepare();
    duration = seconds;
    begin(transition(motionData.enter, restore, contract2.loopAnchor, true));
    setState("enter");
    return { action: "sing", state: state2, durationSeconds: duration };
  }
  function play(name) {
    prepare();
    const doc = transition(motionData[name], restore, restore, true, name);
    lead = (doc.Meta.Duration - motionData[name].Meta.Duration) / 2;
    piece = name;
    begin(doc);
    setState("piece");
    duration = clipSeconds;
  }
  function curtain() {
    finishAfterEnter = false;
    piece = "curtain";
    begin(transition(motionData.thanks, lastDrivenPose, restore, true, piece, curtainOffset), false, curtainOffset);
    setState("piece");
    duration = clipSeconds;
  }
  function finishSong() {
    if (!motionData.thanks) {
      stop();
      return;
    }
    if (state2 === "enter") finishAfterEnter = true;
    else if (state2 === "loop") curtain();
  }
  function stop(handoff = false) {
    if (state2 === "idle" || state2 === "exit" || handoff && (piece || finishAfterEnter)) return { action: "sing", state: state2 };
    const from = lastDrivenPose || snapshot(), solo = piece === "solo_line";
    piece = null;
    finishAfterEnter = false;
    if (solo && elapsed >= soloRelease + lead) {
      const time = elapsed;
      setState("exit");
      elapsed = time;
      return { action: "sing", state: state2 };
    }
    if (solo && from[arm] <= soloRest) {
      begin(transition(motionData.solo_line, from, restore, false, "solo_release", soloRelease), false, soloRelease);
    } else begin(transition(motionData.exit, from, restore, false));
    setState("exit");
    return { action: "sing", state: state2 };
  }
  function reset() {
    manager.stopAllMotions();
    active = null;
    lastDrivenPose = null;
    piece = null;
    finishAfterEnter = false;
    setState("idle");
    for (const id of ids) set2(id, restore[id]);
    set2("ParamMicrophone", 0);
    return { action: "sing", state: state2 };
  }
  function update(dt, sustain = false) {
    if (!Number.isFinite(dt) || dt < 0) throw Error("dt must be finite and nonnegative");
    let remaining = dt;
    while (state2 !== "idle") {
      const limit = state2 === "loop" ? sustain ? Infinity : duration : clipSeconds;
      const step = Math.min(remaining, Math.max(0, limit - elapsed));
      manager.updateMotion(model, step);
      elapsed += step;
      remaining = Math.max(0, remaining - step);
      if (state2 === "loop") loopElapsed = elapsed;
      if (contract2.stagePerformance !== 82) set2("ParamMicrophone", state2 === "loop" ? 1 : 0);
      lastDrivenPose = snapshot();
      if (elapsed >= limit - 1e-9) {
        if (state2 === "enter") {
          if (finishAfterEnter) curtain();
          else {
            setState("loop");
            begin(motionData.loop, true);
            set2("ParamMicrophone", 1);
            lastDrivenPose = snapshot();
          }
        } else if (state2 === "loop") stop();
        else reset();
      } else break;
      if (remaining <= 1e-12) break;
    }
    return remaining;
  }
  function dispatch(request) {
    if (!request || request.action !== "sing") throw Error("Unsupported action");
    if (request.command === "start") return start(request.durationSeconds ?? 16);
    if (request.command === "stop") return stop();
    throw Error("command must be start or stop");
  }
  return { start, play, stop, finishSong, reset, update, dispatch, get state() {
    return state2;
  }, get status() {
    return { state: state2, piece, elapsed, loopElapsed, durationSeconds: duration };
  }, log };
}

// secondary-motion.js
function createSecondaryMotion({ model, params: params2, specs }) {
  const reset = () => {
    for (const p of params2) model.setParameterValueByIndex(p.index, p.default);
  };
  const snapshot = () => {
    model.update();
    return Array.from({ length: model.getDrawableCount() }, (_, i) => Float32Array.from(model.getDrawableVertices(i)));
  };
  const drawableIndex = new Map(Array.from({ length: model.getDrawableCount() }, (_, i) => [model.getDrawableId(i).getString(), i]));
  reset();
  const base = snapshot();
  const entries = [];
  for (const spec of specs) {
    const p = params2.find((x) => x.id === spec.id);
    if (!p) continue;
    if (spec.type === "swing") {
      const members = spec.drawables.map((id) => drawableIndex.get(id)).filter((i) => i !== void 0);
      if (!members.length) continue;
      const bbox = (d) => {
        const v = base[d];
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let k = 0; k < v.length; k += 2) {
          x0 = Math.min(x0, v[k]);
          x1 = Math.max(x1, v[k]);
          y0 = Math.min(y0, v[k + 1]);
          y1 = Math.max(y1, v[k + 1]);
        }
        return { x0, x1, y0, y1, area: (x1 - x0) * (y1 - y0) };
      };
      const boxes = members.map(bbox);
      const pivotDrawable = members[boxes.indexOf(boxes.reduce((a, b) => b.area < a.area ? b : a))];
      const pivot = centroid(base[pivotDrawable]);
      const length = pivot[1] - Math.min(...boxes.map((b) => b.y0));
      entries.push({ ...spec, index: p.index, members, pivotDrawable, length });
      continue;
    }
    const measure = (value) => {
      reset();
      model.setParameterValueByIndex(p.index, value);
      const shot = snapshot(), out = [];
      for (let d = 0; d < shot.length; d++) {
        const delta = new Float32Array(shot[d].length);
        let moved = false;
        for (let k = 0; k < delta.length; k++) {
          delta[k] = shot[d][k] - base[d][k];
          if (Math.abs(delta[k]) > 1e-7) moved = true;
        }
        if (moved) out.push({ drawable: d, delta });
      }
      return out;
    };
    entries.push({ ...spec, type: "amplify", index: p.index, max: p.max, min: p.min, pos: measure(p.max), neg: measure(p.min) });
  }
  reset();
  model.update();
  const amplify = (entry, value, gain) => {
    if (!value || !gain) return;
    const list = value > 0 ? entry.pos : entry.neg;
    const scale = gain * value / (value > 0 ? entry.max : entry.min);
    for (const { drawable, delta } of list) {
      const pos = model.getDrawableVertices(drawable);
      for (let k = 0; k < pos.length; k++) pos[k] += delta[k] * scale;
    }
  };
  const swing = (entry, value) => {
    const theta = value * entry.maxDegrees * Math.PI / 180;
    if (!theta) return;
    const [px, py] = centroid(model.getDrawableVertices(entry.pivotDrawable));
    for (const d of entry.members) {
      const pos = model.getDrawableVertices(d);
      for (let k = 0; k < pos.length; k += 2) {
        const below = Math.max(0, Math.min(1, (py - pos[k + 1]) / entry.length));
        const a = theta * (entry.rigid + (1 - entry.rigid) * below), c = Math.cos(a), s = Math.sin(a);
        const x = pos[k] - px, y = pos[k + 1] - py;
        pos[k] = px + x * c - y * s;
        pos[k + 1] = py + x * s + y * c;
      }
    }
  };
  return {
    entries,
    // Call right after model.update(). For amplify, the core already applied gain 1.
    apply(override) {
      for (const e of entries) {
        const current = model.getParameterValueByIndex(e.index), o = override?.[e.id];
        const value = o?.value ?? current;
        if (e.type === "swing") swing(e, value);
        else {
          amplify(e, value, o?.gain ?? e.gain);
          amplify(e, current, -1);
        }
      }
    }
  };
}
function centroid(v) {
  let x = 0, y = 0;
  for (let k = 0; k < v.length; k += 2) {
    x += v[k];
    y += v[k + 1];
  }
  return [x / (v.length / 2), y / (v.length / 2)];
}

// life-controller.js
var clamp01 = (x) => Math.max(0, Math.min(1, x));
var smooth = (x) => {
  x = clamp01(x);
  return x * x * (3 - 2 * x);
};
var bump = (u, rise = 0.25, fall = 0.25) => smooth(u / rise) * smooth((1 - u) / fall);
var ease = (value, target, dt, tau) => value + (target - value) * (1 - Math.exp(-dt / tau));
var PROFILES = {
  neutral: {},
  smile: { rate: 1.05, shoulder: 0.05 },
  smile_closed: { rate: 1.1, shoulder: 0.08 },
  smirk: { rate: 1.05 },
  surprised: { rate: 1.2, gasp: 1 },
  shy: { rate: 1.1, shoulder: 0.25, headX: -3, headY: -2.5, headZ: 3 },
  embarrassed: { rate: 1.25, shoulder: 0.2 },
  sad: { rate: 0.7, depth: 0.85, shoulder: -0.35, headY: -3 },
  worry: { rate: 1.15, shoulder: 0.1, headY: -1 },
  thinking: { rate: 0.9 },
  dislike: { shoulder: 0.1 },
  angry: { rate: 1.6, depth: 0.75, shoulder: 0.35 },
  serious: { rate: 0.95 },
  cry: { rate: 1.35, depth: 0.9, shoulder: 0.2, tremor: 0.12 }
};
var BASE = { rate: 1, depth: 1, shoulder: 0, tremor: 0, headX: 0, headY: 0, headZ: 0 };
var MICRO = {
  glance: { weight: 3, duration: 2.2, pose: (u, dir) => {
    const e = bump(u, 0.2, 0.3);
    return { eyeX: 0.5 * dir * e, eyeY: 0.05 * e, headX: 6 * dir * e };
  } },
  tilt: { weight: 2, duration: 3, pose: (u, dir) => {
    const e = bump(u, 0.3, 0.3);
    return { headZ: 6 * dir * e, headX: 2 * dir * e };
  } },
  sigh: { weight: 2, duration: 3.4, pose: (u) => {
    const inhale = smooth(u / 0.4) * (1 - smooth((u - 0.4) / 0.25)), exhale = smooth((u - 0.4) / 0.2) * smooth((1 - u) / 0.35);
    return { breath: 0.35 * inhale - 0.15 * exhale, shoulder: 0.55 * inhale - 0.3 * exhale, headY: -2.5 * exhale, eye: 1 - 0.2 * exhale };
  } },
  lookDown: { weight: 1.5, duration: 2.4, pose: (u, dir) => {
    const e = bump(u, 0.25, 0.3);
    return { eyeY: -0.45 * e, eyeX: 0.15 * dir * e, headY: -4 * e };
  } }
};
var sighPose = (u) => MICRO.sigh.pose(u);
function createLifeController({ random = Math.random, hour = () => (/* @__PURE__ */ new Date()).getHours(), drowsyAfter = null, sleepAfter = null } = {}) {
  let time = 0, breathPhase = 0;
  const profile = { ...BASE };
  let gasp = 0, lastEmotion = "neutral";
  let nextBlink = 3 + random() * 3, blinkStart = -1, secondBlink = -1, blinkSlow = 1, lastBlink = -10;
  let lid = 1, lidClosed = false;
  let nextMicro = 12 + random() * 15, micro = null;
  let speechNodStart = -10, speechNodAmp = 0, speechNods = 0;
  let fast = 0, slow = 0, talk = 0, listen = 0, nextListenNod = 3, listenNodStart = -10;
  let userIdle = null, lastHostActivity = 0, drowsy = 0, asleep = 0, nextNodOff = 15, nodOffStart = -10, mode = "awake";
  const blinkAt = (t) => {
    if (lidClosed) return;
    if (blinkStart < 0 || t - blinkStart > 0.28 * blinkSlow) {
      blinkStart = t;
      blinkSlow = 1 + 0.8 * drowsy;
      lastBlink = t;
    }
  };
  const blinkLid = (t) => {
    if (blinkStart < 0) return 1;
    const a = (t - blinkStart) / blinkSlow;
    if (a < 0.13) return 1 - a / 0.13;
    if (a < 0.26) return (a - 0.13) / 0.13;
    return 1;
  };
  const heldIdle = (weight, duration) => ({ weight, duration, pose: () => ({}) });
  const companionMicro = { ...MICRO, glance: heldIdle(3, 4.3), weight_shift: heldIdle(2.4, 9), finger_rub: heldIdle(2.1, 2.9) };
  let previousMicro = null;
  const pickMicro = (enhanced) => {
    const entries = Object.entries(enhanced ? companionMicro : MICRO).filter(([name]) => !enhanced || name !== previousMicro), total = entries.reduce((s, [, m]) => s + m.weight, 0);
    let r = random() * total;
    for (const [name, m] of entries) {
      if ((r -= m.weight) <= 0) return { name, m, start: time, dir: random() < 0.5 ? -1 : 1 };
    }
    return { name: entries[0][0], m: entries[0][1], start: time, dir: 1 };
  };
  return {
    // Any real interaction: chat, gestures, expression changes, voice, gaze chord.
    poke() {
      lastHostActivity = time;
      if (asleep > 0.5 || drowsy > 0.5) blinkAt(time);
    },
    // Seconds since the user's last keyboard/mouse input (host-provided, optional).
    setUserIdle(seconds) {
      if (Number.isFinite(seconds) && seconds >= 0) {
        if (userIdle !== null && seconds < userIdle - 1) this.poke();
        userIdle = seconds;
      }
    },
    update(dt, ctx) {
      time += dt;
      const t = time;
      if (ctx.emotion !== lastEmotion) {
        if ((PROFILES[ctx.emotion] || {}).gasp) gasp = 1;
        if (t - lastBlink > 2) blinkAt(t);
        lastEmotion = ctx.emotion;
      }
      const target = { ...BASE, ...PROFILES[ctx.emotion] || {} };
      for (const k of Object.keys(BASE)) profile[k] = ease(profile[k], target[k], dt, 0.6);
      gasp = Math.max(0, gasp - dt / 1.2);
      const night = hour() < 6;
      const away = userIdle ?? (t - lastHostActivity) * 0.5;
      const since = Math.min(away, t - lastHostActivity);
      const drowsyLimit = drowsyAfter ?? (night ? 120 : 300), sleepLimit = sleepAfter ?? (night ? 360 : 720);
      const canDoze = ctx.free;
      const wantDrowsy = canDoze && since > drowsyLimit, wantSleep = canDoze && since > sleepLimit;
      drowsy = ease(drowsy, wantDrowsy ? 1 : 0, dt, wantDrowsy ? 6 : 0.5);
      asleep = ease(asleep, wantSleep ? 1 : 0, dt, wantSleep ? 8 : 0.6);
      mode = asleep > 0.5 ? "asleep" : drowsy > 0.5 ? "drowsy" : "awake";
      let nodOff = 0;
      if (drowsy > 0.7 && asleep < 0.3 && !lidClosed) {
        if (t >= nextNodOff && nodOffStart < 0) nodOffStart = t;
        if (nodOffStart >= 0) {
          const a = t - nodOffStart;
          nodOff = a < 1.6 ? smooth(a / 1.6) : Math.max(0, 1 - (a - 1.6) / 0.25);
          if (a >= 1.6 && a - dt < 1.6) blinkAt(t);
          if (a > 1.85) {
            nodOffStart = -1;
            nextNodOff = t + 12 + random() * 13;
          }
        }
      } else {
        nodOffStart = -1;
        nextNodOff = t + 12 + random() * 13;
      }
      const level = ctx.speaking ? ctx.audioLevel : 0;
      fast = ease(fast, level, dt, 0.09);
      slow = ease(slow, level, dt, 0.8);
      talk = ease(talk, ctx.speaking ? 1 : 0, dt, 0.3);
      const accent = Math.max(0, fast - slow);
      if (ctx.speaking && accent > 0.14 && t - speechNodStart > 1.1) {
        speechNodStart = t;
        speechNodAmp = Math.min(1, accent * 3);
        speechNods++;
      }
      const speechNod = t - speechNodStart < 0.4 ? Math.sin(Math.PI * (t - speechNodStart) / 0.4) * speechNodAmp : 0;
      listen = ease(listen, ctx.listening ? 1 : 0, dt, 0.4);
      if (!ctx.companionManaged && ctx.listening && t >= nextListenNod) {
        listenNodStart = t;
        nextListenNod = t + 2.5 + random() * 2.5;
      }
      const listenNod = t - listenNodStart < 0.7 ? Math.sin(Math.PI * (t - listenNodStart) / 0.7) : 0;
      let pose = {};
      if (micro) {
        const u = (t - micro.start) / micro.m.duration;
        if (u >= 1 || !ctx.free || drowsy > 0.3) micro = null;
        else pose = micro.m.pose(u, micro.dir);
      } else if (t >= nextMicro) {
        if (ctx.free && drowsy < 0.3) {
          micro = pickMicro(ctx.companionManaged);
          previousMicro = micro.name;
        }
        nextMicro = t + 12 + random() * 23;
      }
      if (t >= nextBlink) {
        blinkAt(t);
        if (random() < 0.08 && !lidClosed) secondBlink = t + 0.32;
        nextBlink = t + (4 + random() * 5) * (1 + 0.6 * drowsy);
      }
      if (secondBlink > 0 && t >= secondBlink) {
        blinkAt(t);
        secondBlink = -1;
      }
      if (lidClosed) {
        blinkStart = -1;
        secondBlink = -1;
      }
      const awake = 1 - 0.45 * drowsy - 0.55 * asleep;
      const sustained = Math.max(0, awake * (pose.eye ?? 1) * (1 - nodOff * 0.9));
      if (lidClosed ? sustained > 0.36 : sustained < 0.32) lidClosed = !lidClosed;
      lid = ease(lid, lidClosed ? 0 : sustained, dt, 0.045);
      const eye = Math.max(0, Math.min(blinkLid(t), 1) * lid);
      const rate = profile.rate * (1 - 0.25 * drowsy - 0.15 * asleep);
      breathPhase += dt * 1.25 * rate;
      const depth = profile.depth * (1 + 0.2 * asleep);
      const inhale = -Math.cos(breathPhase);
      const sob = profile.tremor * Math.sin(t * 21) * (0.6 + 0.4 * Math.sin(t * 2.3));
      const breath = clamp01(0.5 + 0.5 * depth * inhale + (pose.breath ?? 0) + 0.4 * gasp);
      const shoulder = Math.max(-1, Math.min(1, 0.8 * depth * inhale + profile.shoulder + (pose.shoulder ?? 0) + sob + 0.5 * gasp - 0.2 * asleep));
      const wander = talk * (1.4 * Math.sin(t * 0.6) + 0.8 * Math.sin(t * 1.1 + 1));
      return {
        mode,
        eye,
        breath,
        shoulder,
        blinking: blinkLid(t) < 1,
        headX: profile.headX + (pose.headX ?? 0) + wander,
        headY: profile.headY + (pose.headY ?? 0) - 3 * talk * speechNod + 3 * gasp + listen * 1.5 - 4 * listenNod * listen - 5 * drowsy - 4 * asleep - 9 * nodOff,
        headZ: profile.headZ + (pose.headZ ?? 0) + talk * 1 * Math.sin(t * 0.5) + 3 * listen + 3 * drowsy + 2 * asleep,
        eyeX: pose.eyeX ?? 0,
        eyeY: (pose.eyeY ?? 0) - 0.15 * drowsy,
        brow: 0.15 * talk * speechNod + 0.1 * listen,
        status: {
          mode,
          drowsy: +drowsy.toFixed(2),
          asleep: +asleep.toFixed(2),
          lidClosed,
          speechNods,
          micro: micro?.name ?? null,
          microAge: micro ? t - micro.start : 0,
          microStart: micro?.start ?? null,
          microDir: micro?.dir ?? 0,
          userIdle,
          talk: +talk.toFixed(2),
          listen: +listen.toFixed(2)
        }
      };
    }
  };
}

// companion-controller.js
var clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
var ramp = (a, b, t) => {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
var span = (t, a, b, c, d) => ramp(a, b, t) * (1 - ramp(c, d, t));
var follow = (from, to, dt, tau) => from + (to - from) * (1 - Math.exp(-dt / tau));
var restActions = { rest_gaze: "glance", weight_shift: "weight_shift", finger_rub: "finger_rub" };
var companionMotions = { comfort: 4.4, share_joy: 5.2, rest_gaze: 4.4, weight_shift: 9, finger_rub: 2.9 };
function createCompanionController() {
  let time = 0, state2 = "idle";
  let eyeFocus = 0, headFocus = 0, eyeOffset = 0, headOffset = 0, eyelid = 0, lean = 0, leanGoal = 0;
  let lastShift = null, lastShiftDir = 0, waitDue = null, waitStart = -10, thumb = 0;
  let status = {};
  let facial = { brow: 0, angle: 0, wide: 0, lid: 0 };
  function onState(next) {
    if (next === state2) return;
    if (state2 === "responding" && next === "idle") waitDue = Math.random() < 0.42 ? time + 5 + Math.random() * 4 : null;
    if (next !== "idle") {
      waitDue = null;
      waitStart = -10;
    }
    state2 = next;
  }
  function clear() {
    state2 = "idle";
    waitDue = null;
    waitStart = -10;
    eyeFocus = headFocus = eyeOffset = headOffset = eyelid = lean = leanGoal = thumb = 0;
    lastShift = null;
    facial = { brow: 0, angle: 0, wide: 0, lid: 0 };
    status = {};
  }
  return {
    onState,
    clear,
    get status() {
      return status;
    },
    step(dt, ctx, get2, set2) {
      onState(ctx.state);
      time += dt;
      const motion = ctx.action?.motion || "", age = ctx.action ? ctx.ordinaryTime - ctx.action.started_at : 0;
      const explicit = restActions[motion], quiet = state2 === "idle" && !ctx.speaking && !ctx.action && !ctx.manual;
      const awake = ctx.life.mode === "awake" && ctx.life.drowsy < 0.25;
      let kind = explicit || (quiet && awake ? ctx.life.micro : null);
      let u = explicit ? age : ctx.life.microAge || 0, dir = explicit ? ctx.action.look === "left" ? -1 : 1 : ctx.life.microDir || 1;
      if (waitDue !== null && time >= waitDue) {
        if (quiet && awake && !kind) waitStart = time;
        waitDue = null;
      }
      if (!quiet || !awake) waitStart = -10;
      if (!kind && time - waitStart < 2.9) {
        kind = "finger_rub";
        u = time - waitStart;
      }
      const listening = state2 === "listening", attentiveness = awake && listening;
      eyeFocus = follow(eyeFocus, attentiveness && !ctx.manual ? 1 : 0, dt, 0.1);
      headFocus = follow(headFocus, attentiveness && !ctx.manual ? 1 : 0, dt, 0.3);
      const gaze = kind === "glance";
      eyeOffset = follow(eyeOffset, gaze ? 0.46 * dir * span(u, 0, 0.2, 2.65, 3.08) : 0, dt, gaze ? 0.055 : 0.1);
      headOffset = follow(headOffset, gaze ? 5.8 * dir * span(u, 0.24, 0.78, 2.91, 3.8) : 0, dt, 0.19);
      eyelid = follow(eyelid, gaze ? 0.11 * span(u, 0.28, 0.7, 2.64, 3.22) : 0, dt, 0.12);
      if (kind === "weight_shift") {
        const token = explicit ? ctx.action.id : ctx.life.microStart;
        if (lastShift !== token) {
          lastShift = token;
          if (!explicit && dir === lastShiftDir) dir = -dir;
          leanGoal = dir;
          lastShiftDir = dir;
        }
      } else if (!quiet || !awake) {
        leanGoal = 0;
        lastShift = null;
      }
      lean = follow(lean, leanGoal, dt, leanGoal === 0 ? 0.77 : 1.38);
      const strength = ctx.action?.intensity ?? 0.75;
      const care = motion === "comfort" ? strength : 0, joy = motion === "share_joy" ? strength : 0;
      const soften = care * span(age, 0.2, 1.1, 3.02, 4.25);
      const release = care * span(age, 0.78, 1.95, 2.96, 4.25);
      const lift = joy * span(age, 0.22, 0.65, 1.38, 2.64);
      const delight = joy * span(age, 0, 0.36, 0.7, 1.72);
      const warm = joy * span(age, 0.53, 1.2, 3.1, 4.95);
      const eyeLock = Math.max(eyeFocus * 0.9, soften * 0.8);
      set2("ParamEyeBallX", get2("ParamEyeBallX") * (1 - eyeLock) + eyeOffset);
      set2("ParamEyeBallY", get2("ParamEyeBallY") * (1 - eyeLock) + 0.045 * eyeFocus - 0.055 * soften);
      set2("ParamAngleX", get2("ParamAngleX") * (1 - 0.56 * headFocus) + headOffset);
      set2("ParamAngleY", get2("ParamAngleY") * (1 - 0.5 * headFocus) + 1.5 * headFocus - 2.8 * soften + 3.8 * delight);
      set2("ParamAngleZ", get2("ParamAngleZ") - 0.85 * lean + 2.6 * soften - 2.15 * warm);
      set2("ParamBodyAngleX", get2("ParamBodyAngleX") + 2.05 * lean);
      set2("ParamBodyAngleZ", get2("ParamBodyAngleZ") + 2.75 * lean - 0.55 * soften);
      set2("ParamShoulderY", get2("ParamShoulderY") - 0.115 * Math.abs(lean) - 0.36 * release + 0.32 * lift);
      set2("ParamBreath", get2("ParamBreath") + 0.13 * care * span(age, 0.03, 0.36, 0.55, 1.24) - 0.18 * release + 0.09 * lift);
      facial = { brow: 0.24 * soften + 0.26 * delight, angle: 0.15 * soften, wide: 0.28 * delight, lid: eyelid + 0.085 * soften };
      if (motion === "share_joy") set2("ParamArmAction", 2 * span(age, 0.52, 1.82, 3.06, 4.95));
      const desired = kind === "finger_rub" && awake ? span(u, 0.12, 0.85, 1, 1.64) + 0.48 * span(u, 1.48, 1.92, 2.02, 2.67) : 0;
      thumb = follow(thumb, desired, dt, desired > thumb ? 0.06 : 0.08);
      const allowThumb = (!ctx.action || motion === "finger_rub") && state2 === "idle" && !ctx.speaking && !ctx.manual && awake && Math.abs(get2("ParamArmAction")) < 1e-3;
      if (allowThumb && thumb > 1e-3) set2("ParamArmAction", -15 - thumb);
      else if (!allowThumb) thumb = 0;
      status = {
        listening,
        releaseNodEnabled: false,
        micro: kind || null,
        eyeOffset: +eyeOffset.toFixed(4),
        headOffset: +headOffset.toFixed(4),
        lean: +lean.toFixed(4),
        thumb: +thumb.toFixed(4),
        comfort: +soften.toFixed(4),
        joy: +warm.toFixed(4)
      };
    },
    face(name, get2, set2) {
      if (name === "cry" || name === "angry") return;
      for (const id of ["ParamBrowLY", "ParamBrowRY"]) set2(id, get2(id) + facial.brow);
      for (const id of ["ParamBrowAngleL", "ParamBrowAngleR"]) set2(id, get2(id) + facial.angle);
      set2("ParamEyeWide", get2("ParamEyeWide") + facial.wide);
      for (const id of ["ParamEyeLOpen", "ParamEyeROpen"]) set2(id, get2(id) * (1 - facial.lid));
    }
  };
}
function createFabricFollow() {
  let last2 = null, root = 0, left = 0, right = 0, bow = 0, collar = 0;
  return function apply(dt, get2, set2, reset) {
    const yaw = get2("ParamAngleX"), pitch = get2("ParamAngleY"), roll = get2("ParamAngleZ");
    const chest = get2("ParamBodyAngleZ"), shoulder = get2("ParamShoulderY");
    const head = 0.8 * yaw + 0.42 * roll;
    const goals = [head, head + 0.32 * pitch, head - 0.27 * pitch, 0.7 * chest + 0.2 * roll + 1.5 * shoulder, shoulder];
    if (reset || last2 === null) {
      [root, left, right, bow, collar] = goals;
      last2 = true;
      return;
    }
    root = follow(root, goals[0], dt, 0.115);
    left = follow(left, goals[1], dt, 0.39);
    right = follow(right, goals[2], dt, 0.47);
    bow = follow(bow, goals[3], dt, 0.22);
    collar = follow(collar, goals[4], dt, 0.16);
    for (const [id, delta] of [
      ["ParamHairFront", (root - head) * 0.035],
      ["ParamHairBangL", (root - head) * 0.024],
      ["ParamHairBangR", (root - head) * 0.021],
      ["ParamHairSideL", (left - goals[1]) * 0.087],
      ["ParamHairSideR", (right - goals[2]) * 0.081],
      ["ParamHairBack", ((left + right) * 0.5 - head) * 0.039],
      ["ParamBowSway", (bow - goals[3]) * 0.105]
    ]) {
      set2(id, clamp(get2(id) + delta, -0.6, 0.6));
    }
    set2("ParamCollarFollow", get2("ParamCollarFollow") + 0.085 * collar + 9e-3 * pitch);
  };
}

// worry-idle.js
function createWorryIdle() {
  let strength = null, consumed = false, away = 3, quiet = 0, worriedFor = 0;
  function reset() {
    strength = null;
    consumed = false;
    away = 3;
    quiet = worriedFor = 0;
  }
  return {
    reset,
    select(motion, intensity) {
      strength = intensity;
      if (["worry_rub", "comfort", "hug"].includes(motion)) consumed = true;
    },
    afterReply() {
      if (consumed || (strength === null ? worriedFor < 11 : strength < 0.78)) return false;
      strength = strength ?? 0.78;
      quiet = 0;
      return true;
    },
    tick(dt, worried, free) {
      if (!worried) {
        quiet = 0;
        away += dt;
        if (away >= 2.5) reset();
        return false;
      }
      away = 0;
      worriedFor += dt;
      quiet = free ? quiet + dt : 0;
      if (consumed || !free || strength !== null && strength < 0.78 || quiet < (strength === null ? 11 : 2.6)) return false;
      consumed = true;
      return true;
    }
  };
}
function rubRelease(arm) {
  return releaseSteps(arm <= -18.4 && arm >= -19.6 ? [[arm, -19, 0.28]] : []);
}
function hugRelease(arm) {
  if (arm > -21) return releaseSteps([]);
  const travel = Math.max(0, -arm - 21);
  const legs = [];
  if (travel > 1) legs.push([arm, -22, 0.22 + 0.23 * (travel - 1)]);
  const remaining = Math.min(travel, 1);
  if (remaining > 0) legs.push([-21 - remaining, -21, 0.75 * remaining]);
  return releaseSteps(legs);
}
function releaseSteps(legs) {
  let time = 0;
  return function step(dt) {
    time += dt;
    while (legs.length) {
      const [from, to, span2] = legs[0];
      if (time < span2) {
        const t = time / span2;
        return from + (to - from) * t * t * (3 - 2 * t);
      }
      time -= span2;
      legs.shift();
    }
    return null;
  };
}

// hug-hand-hold.js
function createHugHandHold(model, spec, readArm, writeArm) {
  if (!spec) return null;
  const previous = readArm();
  const layers = [];
  const ease2 = (x) => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  };
  try {
    writeArm(spec.holdArm);
    model.update();
    for (let i = 0; i < model.getDrawableCount(); i++) {
      if (!spec.drawables.includes(model.getDrawableId(i).getString())) continue;
      const rest = model.getDrawableVertices(i).slice();
      const uv = model.getDrawableVertexUvs(i);
      const ys = uv.filter((_, k) => k % 2 === 1);
      const lo = Math.min(...ys), hi = Math.max(...ys);
      if (!(hi > lo)) continue;
      let top = 0, bottom = 0, nt = 0, nb = 0;
      for (let j = 0; j < ys.length; j++) {
        const u = (ys[j] - lo) / (hi - lo);
        if (u < 0.15) {
          top += rest[j * 2 + 1];
          nt++;
        }
        if (u > 0.85) {
          bottom += rest[j * 2 + 1];
          nb++;
        }
      }
      const topAtLo = top / nt > bottom / nb;
      const weight = ys.map((y) => ease2(((topAtLo ? y - lo : hi - y) / (hi - lo) - 0.06) / 0.39));
      const root = [];
      for (let j = 0; j < weight.length; j++) if (weight[j] === 0) root.push(2 * j);
      const pivot = center(rest, root);
      layers.push({ i, rest, weight, root, pivot });
    }
  } finally {
    writeArm(previous);
    model.update();
  }
  const follow2 = spec.speechFollow;
  const span2 = layers.length === 2 ? Math.hypot(
    layers[1].pivot.x - layers[0].pivot.x,
    layers[1].pivot.y - layers[0].pivot.y
  ) : 0;
  const reach = (follow2?.maxShiftShoulderRatio || 0) * span2;
  const angle = (follow2?.maxRotationDegrees || 0) * Math.PI / 180;
  const enabled = span2 > 0 && follow2?.lagSeconds > 0 && (reach > 0 || angle > 0);
  let gate = 0, linger = 0, shiftX = 0, shiftY = 0, tilt = 0;
  return (arm, dt, level) => {
    const blend = ease2((arm - spec.blendStartArm) / (spec.holdArm - spec.blendStartArm));
    if (!blend) {
      gate = linger = shiftX = shiftY = tilt = 0;
      return;
    }
    if (enabled) {
      if (level > 0.035 && blend > 0.995) {
        linger = 0.14;
        gate = Math.min(1, gate + dt / 0.26);
      } else {
        gate = Math.max(0, gate - Math.max(0, dt - linger) / 0.46);
        linger = Math.max(0, linger - dt);
      }
      if (gate > 0) {
        const [a, b] = layers;
        const p = center(model.getDrawableVertices(a.i), a.root);
        const q = center(model.getDrawableVertices(b.i), b.root);
        const dx = (p.x - a.pivot.x + q.x - b.pivot.x) * 0.5, dy = (p.y - a.pivot.y + q.y - b.pivot.y) * 0.5;
        const sx = b.pivot.x - a.pivot.x, sy = b.pivot.y - a.pivot.y, ux = q.x - p.x, uy = q.y - p.y;
        const roll = Math.atan2(sx * uy - sy * ux, sx * ux + sy * uy);
        const lag = -Math.expm1(-dt / follow2.lagSeconds);
        const targetX = reach > 0 ? reach * Math.tanh(dx / reach) : 0;
        const targetY = reach > 0 ? reach * Math.tanh(dy / reach) : 0;
        const targetTilt = angle > 0 ? angle * Math.tanh((roll + 0.45 * dx / span2) / angle) : 0;
        shiftX += (targetX - shiftX) * lag;
        shiftY += (targetY - shiftY) * lag;
        tilt += (targetTilt - tilt) * lag;
      } else {
        shiftX = shiftY = tilt = 0;
      }
    }
    const amount = 5 * ease2(gate);
    const sin = Math.sin(amount * tilt), cosDelta = Math.cos(amount * tilt) - 1;
    for (const { i, rest, weight, pivot } of layers) {
      const vertices = model.getDrawableVertices(i);
      for (let j = 0; j < weight.length; j++) {
        const k = j * 2, a = blend * weight[j];
        if (a === 0) continue;
        const x = rest[k] - pivot.x, y = rest[k + 1] - pivot.y;
        const tx = rest[k] + amount * shiftX + cosDelta * x - sin * y;
        const ty = rest[k + 1] + amount * shiftY + sin * x + cosDelta * y;
        vertices[k] = a === 1 ? tx : vertices[k] + a * (tx - vertices[k]);
        vertices[k + 1] = a === 1 ? ty : vertices[k + 1] + a * (ty - vertices[k + 1]);
      }
    }
  };
}
function center(vertices, indices) {
  let x = 0, y = 0;
  for (const k of indices) {
    x += vertices[k];
    y += vertices[k + 1];
  }
  return { x: x / indices.length, y: y / indices.length };
}

// eye-swap.js
function createEyeSwap({ model, params: params2, eyes = ["ParamEyeLOpen", "ParamEyeROpen"] }) {
  const reset = () => {
    for (const p of params2) model.setParameterValueByIndex(p.index, p.default);
  };
  const count = model.getDrawableCount(), entries = /* @__PURE__ */ new Map();
  for (const id of eyes) {
    const p = params2.find((x) => x.id === id);
    if (!p) continue;
    const lo = new Float32Array(count).fill(Infinity), hi = new Float32Array(count).fill(-Infinity);
    for (let v = 0; v <= 1.0001; v += 0.02) {
      reset();
      model.setParameterValueByIndex(p.index, v);
      model.update();
      for (let d = 0; d < count; d++) {
        const o = model.getDrawableOpacity(d);
        if (o < lo[d]) lo[d] = o;
        if (o > hi[d]) hi[d] = o;
      }
    }
    for (let d = 0; d < count; d++) if (hi[d] - lo[d] > 0.05) entries.set(d, { drawable: d, min: lo[d], max: hi[d] });
  }
  reset();
  model.update();
  const list = [...entries.values()];
  const eyeIndex = eyes.map((id) => params2.find((x) => x.id === id)?.index).filter((i) => i !== void 0);
  return {
    drawables: list.map((e) => model.getDrawableId(e.drawable).getString()),
    // Call right after model.update(). Only inside the ghost range of eye openness; below it
    // the closed line keeps the model's own fade. Hysteresis stops a drawable whose opacity
    // sits near the midpoint from flipping every frame (flicker).
    apply() {
      const open = Math.min(...eyeIndex.map((i) => model.getParameterValueByIndex(i)));
      const ops = model._model.drawables.opacities;
      const active = open > 0.08 && open < 0.32;
      for (const e of list) {
        const o = ops[e.drawable], u = (o - e.min) / (e.max - e.min);
        if (!active || u <= 0.01 || u >= 0.99) {
          e.shown = u >= 0.5;
          continue;
        }
        if (e.shown === void 0) e.shown = u >= 0.5;
        else if (e.shown && u < 0.4) e.shown = false;
        else if (!e.shown && u > 0.6) e.shown = true;
        ops[e.drawable] = e.shown ? e.max : e.min;
      }
    }
  };
}

// mouth-mask-layout.js
function mouthMaskBufferCount(model) {
  const ids = new Set(Array.from({ length: model.getDrawableCount() }, (_, i) => model.getDrawableId(i).getString()));
  return ids.has("ArtMesh_angry_innerMask") && ids.has("ArtMesh_laugh_innerMask") ? 2 : 1;
}
function preserveMouthMaskLayout(renderer, model) {
  if (mouthMaskBufferCount(model) === 1) return false;
  const manager = renderer._drawableClippingManager;
  const contexts = manager?._clippingContextListForMask;
  if (!Array.isArray(contexts) || manager.getRenderTextureCount() !== 2)
    throw Error("Unexpected v007 mouth clipping layout");
  const names = Array.from({ length: model.getDrawableCount() }, (_, i) => model.getDrawableId(i).getString());
  const ids = new Set(["angry", "laugh", "surprised", "cry"].map((name) => "ArtMesh_" + name + "_innerMask").filter((id) => names.includes(id)));
  const mouth2 = contexts.filter((context) => {
    const mask = Array.from(context._clippingIdList || []);
    return mask.length === 1 && ids.has(names[mask[0]]);
  });
  if (mouth2.length !== ids.size || ids.size > 4) throw Error("Mouth clipping context count does not match the model");
  const legacy = contexts.filter((context) => !mouth2.includes(context));
  const original = manager.setupLayoutBounds;
  manager.setupLayoutBounds = function() {
    const count = this._renderTextureCount;
    this._clippingContextListForMask = legacy;
    this._renderTextureCount = 1;
    try {
      original.call(this, legacy.filter((context) => context._isUsing).length);
    } finally {
      this._clippingContextListForMask = contexts;
      this._renderTextureCount = count;
    }
    mouth2.forEach((context) => {
      const channel = ["ArtMesh_angry_innerMask", "ArtMesh_laugh_innerMask", "ArtMesh_surprised_innerMask", "ArtMesh_cry_innerMask"].indexOf(names[context._clippingIdList[0]]);
      context._layoutChannelIndex = channel;
      context._bufferIndex = 1;
      Object.assign(context._layoutBounds, { x: 0, y: 0, width: 1, height: 1 });
    });
  };
  return true;
}

// main.ts
var PetModel = class extends CubismUserModel {
  physics(dt, reset) {
    if (!this._physics) return;
    if (reset) this._physics.stabilization(this.getModel());
    this._physics.evaluate(this.getModel(), dt);
  }
};
var w = window;
var canvas = document.querySelector("#model");
var query = new URLSearchParams(location.search);
var frameLimit = createFrameLimiter(Number(query.get("fps")), Number(query.get("hidden_fps")));
var renderVisible = true;
var renderedFrames = 0;
var animationHandle = null;
var timerHandle = null;
var looks = { center: [0, 0], left: [-0.55, 0], right: [0.55, 0], up: [0, 0.4], down: [0, -0.4] };
var user;
var gl;
var bridge;
var emotion;
var thought;
var singer;
var advance;
var params = [];
var contract;
var bounds;
var physicsOutputs = [];
var resetPhysics = true;
var paramById = /* @__PURE__ */ new Map();
var ready = false;
var baseEmotion = "neutral";
var state = "idle";
var ordinaryTime = 0;
var revision = 0;
var opacity = 1;
var replySelected = false;
var singReplyBound = false;
var musicActive = false;
var action = null;
var lastAction = null;
var pending = [];
var singPose = {};
var last = performance.now();
var lastReport = 0;
var audioAt = 0;
var audioLevel = 0;
var speaking = false;
var mouth = 0;
var manual = { active: false, x: 0, y: 0, at: 0 };
var manualWeight = 0;
var gestureWeight = 0;
var gestureTarget = [0, 0];
var bodyFollowX = 0;
var bodyFollowZ = 0;
var secondary = null;
var holdHugHands = null;
var headRange = {};
var life = null;
var lifeOut = null;
var armValue = 0;
var nativeMotions = /* @__PURE__ */ new Map();
var worryIdle = createWorryIdle();
var nativeManager = null;
var nativeArm = 0;
var returning = null;
var worryRestUntil = 0;
var companion = null;
var fabric = null;
var speechEngage = 0;
var chibiGestures = false;
var leftWave = null;
var chibiRelease = null;
var hopSquash = 0;
var chibiChannels = ["ParamArmAction", "ParamArmRaise", "ParamHandSwing", "ParamChibiToe", "ParamChibiJump"];
function leaveChibiPose() {
  if (!chibiGestures || !action || !nativeMotions.has(action.motion)) return;
  chibiRelease = { pose: Object.fromEntries(chibiChannels.map((id) => [id, get(id)])), age: 0 };
}
function blendChibiExit(dt) {
  if (!chibiRelease) return;
  const old = chibiRelease.pose;
  const t = Math.min(1, (chibiRelease.age += dt) / 0.3);
  const ease2 = (v) => v * v * (3 - 2 * v);
  const weight = 1 - ease2(t);
  const differentHands = old.ParamArmRaise > 0.01 && old.ParamArmAction !== get("ParamArmAction");
  for (const id of chibiChannels) {
    if (id === "ParamArmAction") {
      if (differentHands && t < 0.5) set(id, old[id]);
      continue;
    }
    if (id === "ParamArmRaise" && differentHands) {
      set(id, t < 0.5 ? old[id] * (1 - ease2(2 * t)) : get(id) * ease2(2 * t - 1));
    } else set(id, get(id) * (1 - weight) + old[id] * weight);
  }
  if (t >= 1) chibiRelease = null;
}
function beginAction(id, p, origin) {
  nativeManager = null;
  returning = null;
  leaveChibiPose();
  const clip = p.motion === "wave" && p.look === "left" && leftWave ? leftWave : nativeMotions.get(p.motion);
  let seconds = Math.max(p.hold_ms / 1e3, MOTION_SECONDS[p.motion]);
  if (clip) {
    armValue = nativeArm = 0;
    seconds = clip.getDuration();
    nativeManager = new CubismMotionManager();
    nativeManager.startMotionPriority(clip, false, 3);
    nativeManager.updateMotion(user.getModel(), 0);
  }
  action = { id, ...p, origin, started_at: ordinaryTime, ends_at: ordinaryTime + seconds };
}
function releaseHands() {
  if (action?.motion !== "worry_rub" && action?.motion !== "hug") return;
  returning = action.motion === "hug" ? hugRelease(nativeArm) : rubRelease(nativeArm);
  nativeManager = null;
  armValue = 0;
  lastAction = { ...action, status: "cancelled" };
  action = null;
  revision++;
}
function captureSongStart() {
  worryRestUntil = 0;
  returning = null;
  nativeManager = null;
  if (action && nativeMotions.has(action.motion)) {
    if (chibiGestures) {
      for (const id of chibiChannels) set(id, 0);
      chibiRelease = null;
      hopSquash = 0;
    }
    lastAction = { ...action, status: "cancelled" };
    action = null;
    set("ParamArmAction", 0);
    armValue = 0;
  }
  if (companion) {
    companion.clear();
    if (get("ParamArmAction") <= -15 || action && Object.hasOwn(companionMotions, action.motion)) {
      set("ParamArmAction", 0);
      armValue = 0;
      if (action) {
        lastAction = { ...action, status: "cancelled" };
        action = null;
      }
    }
  }
  return capture();
}
var shapeTarget = null;
var shapeNow = [0, 0];
var shapeWeight = 0;
var eyeSwap = null;
var MOTION_SECONDS = { none: 0, nod: 2, shake: 2, blink: 2, tilt: 2, look_away: 2.4, wink: 0.8, sigh: 3.4, hands_fold: 2.6, hands_clasp: 2.6, hands_pray: 2.6 };
var ARM_POSES = { hands_fold: 1, hands_clasp: 2, hands_pray: 3 };
var holdEnvelope = (a, d, rise, fall) => {
  const s = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  return s(a / rise) * s((d - a) / fall);
};
var softLimit = (v, lo, hi) => {
  const L = v < 0 ? -lo : hi, a = Math.abs(v), k = 0.8 * L;
  if (a <= k) return v;
  const r = L - k;
  return Math.sign(v) * (k + r * Math.tanh((a - k) / r));
};
var capabilities = { expressions: [], motions: Object.keys(MOTION_SECONDS), looks: Object.keys(looks), actions: ["sing"], sing_commands: ["start", "stop"], unsupported: ["head_pat", "cheek_poke", "hug", "shoulder_pat", "wave"] };
var get = (id) => {
  const p = paramById.get(id);
  return p ? user.getModel().getParameterValueByIndex(p.index) : 0;
};
var set = (id, v) => {
  const p = paramById.get(id);
  if (p) user.getModel().setParameterValueByIndex(p.index, Math.max(p.min, Math.min(p.max, v)));
};
var capture = () => Object.fromEntries(params.map((p) => [p.id, get(p.id)]));
var busy = () => singer && singer.state !== "idle";
function startMusic() {
  singPose = captureSongStart();
  singer.start(300);
}
function report() {
  return {
    ok: ready,
    ready,
    revision,
    state,
    speaking,
    opacity,
    profile: contract?.version,
    capabilities,
    rendering: { fps_limit: frameLimit.fps, hidden_fps: frameLimit.hiddenFps, visible: renderVisible && !document.hidden, frames: renderedFrames },
    expression: emotion?.name,
    expression_owner: replySelected ? "reply" : state === "thinking" ? "thinking" : "base",
    action: action ? { ...action, status: "running" } : lastAction,
    singing: singer ? { ...singer.status, active: busy(), music_bound: musicActive, reply_bound: singReplyBound, audio_provided: false, queue_policy: "reject" } : null,
    companion: companion?.status ?? null,
    thought: thought?.state,
    eye_transition: emotion?.eyeTransitionState,
    mouse_gaze: { active: !busy() && manual.active && performance.now() - manual.at < 350, weight: manualWeight, x: manual.x, y: manual.y },
    idle: { motion: "gentle", playing: !busy() && !action },
    life: lifeOut?.status ?? null,
    parameters: ready ? capture() : {},
    model: ready ? { parameters: params.length, drawables: user.getModel().getDrawableCount() } : null
  };
}
function command(c) {
  try {
    if (!ready) throw Error("Renderer not ready");
    const p = c.payload || {};
    if (c.type === "visibility") {
      renderVisible = p.visible !== false;
      scheduleFrame();
      return;
    }
    if (c.type === "presence") {
      life?.setUserIdle(Number(p.idle_seconds));
      return;
    }
    if (["emotion", "perform", "sing", "reset", "state"].includes(c.type) || c.type === "mouse_gaze" && p.active || c.type === "audio" && p.playing) life?.poke();
    if (c.type === "status") {
      pending.push({ id: c.id, status: "observed" });
      return;
    }
    if (c.type === "reply_rest") {
      if (nativeMotions.has("worry_rub") && p.expression === "worry" && state === "idle" && baseEmotion === "smile") {
        if (action?.motion === "worry_rub") worryRestUntil = action.ends_at;
        else if (worryIdle.afterReply()) worryRestUntil = ordinaryTime + 19;
      }
      return;
    }
    if (c.type === "emotion" || c.type === "perform" || c.type === "reset" || c.type === "state" && p.state !== "idle" || c.type === "audio" && p.playing || c.type === "mouse_gaze" && p.active) worryRestUntil = 0;
    if (c.type === "opacity") {
      if (!Number.isFinite(p.value) || p.value < 0 || p.value > 1) throw Error("Invalid opacity");
      opacity = p.value;
      canvas.style.opacity = String(opacity);
      return;
    }
    if (c.type === "music_state") {
      const wasPlaying = musicActive;
      musicActive = !!p.playing;
      singReplyBound = false;
      if (musicActive) {
        if (!busy()) startMusic();
      } else if (p.finished === true) {
        if (wasPlaying) singer.finishSong();
      } else singer.stop(p.finished === false);
      return;
    }
    if (c.type === "audio") {
      audioLevel = Math.max(0, Math.min(1, Number(p.level) || 0));
      speaking = !!p.playing;
      audioAt = performance.now();
      if (Array.isArray(p.shape) && p.shape.length === 2 && p.shape.every((v) => Number.isFinite(v))) shapeTarget = [Math.max(-1, Math.min(1, p.shape[0])), Math.max(-1, Math.min(1, p.shape[1]))];
      else shapeTarget = null;
      return;
    }
    if (c.type === "state") {
      state = p.state;
      companion?.onState(state);
      if ((state === "listening" || state === "thinking") && chibiGestures && action && nativeMotions.has(action.motion)) {
        leaveChibiPose();
        lastAction = { ...action, status: "cancelled" };
        action = null;
        nativeManager = null;
      }
      if (state === "listening" || state === "thinking" || state !== "idle" && action?.origin === "idle") releaseHands();
      if (state === "listening" && companion && action && Object.hasOwn(companionMotions, action.motion)) {
        lastAction = { ...action, status: "cancelled" };
        action = null;
      }
      if (state === "thinking") {
        replySelected = false;
        if (action) {
          lastAction = { ...action, status: "cancelled" };
          action = null;
        }
      }
      if (state === "idle" && singReplyBound) {
        singer.stop();
        singReplyBound = false;
      }
      return;
    }
    if (c.type === "emotion") {
      if (!capabilities.expressions.includes(p.emotion)) throw Error("Unknown expression");
      baseEmotion = p.emotion;
      return;
    }
    if (c.type === "mouse_gaze") {
      if (typeof p.active !== "boolean" || p.active && (!Number.isFinite(p.x) || !Number.isFinite(p.y))) throw Error("Invalid mouse gaze");
      manual = { active: p.active, x: p.active ? Math.max(-1, Math.min(1, p.x)) : manual.x, y: p.active ? Math.max(-1, Math.min(1, p.y)) : manual.y, at: performance.now() };
      return;
    }
    if (c.type === "sing") {
      if (!capabilities.sing_commands.includes(p.command)) throw Error("The active model does not support this singing command");
      if (p.command !== "stop") {
        if (busy()) throw Error("Singing is already active; request rejected, not queued");
        if (p.command === "start") {
          const duration = p.duration_seconds ?? 16;
          if (!Number.isFinite(duration) || duration < 1 || duration > 300) throw Error("Singing duration must be 1..300 seconds");
          singReplyBound = p.reply_bound === true;
          singPose = captureSongStart();
          singer.start(singReplyBound ? 300 : duration);
        } else {
          singReplyBound = false;
          singPose = captureSongStart();
          singer.play(p.command);
        }
      } else {
        singer.stop();
        singReplyBound = false;
      }
      revision++;
      pending.push({ id: c.id, status: p.command === "stop" ? "stopping" : "started" });
      return;
    }
    if (c.type === "reset") {
      leaveChibiPose();
      if (action) lastAction = { ...action, status: "cancelled" };
      action = null;
      returning = null;
      nativeManager = null;
      worryIdle.reset();
      companion?.clear();
      baseEmotion = "neutral";
      state = "idle";
      replySelected = false;
      singReplyBound = false;
      singer.stop();
      revision++;
      pending.push({ id: c.id, status: busy() ? "stopping" : "started" });
      return;
    }
    if (c.type !== "perform") throw Error("Unknown command");
    if (busy()) throw Error("Singing owns the model; stop singing before another action");
    if (!capabilities.expressions.includes(p.expression) || !capabilities.motions.includes(p.motion) || !(p.look in looks) || !Number.isFinite(p.intensity) || p.intensity < 0 || p.intensity > 1 || !Number.isInteger(p.hold_ms) || p.hold_ms < 300 || p.hold_ms > 8e3) throw Error("Invalid semantic command");
    if (action) lastAction = { ...action, status: "cancelled" };
    beginAction(c.id, p, "command");
    if (p.expression === "worry") worryIdle.select(p.motion, p.intensity);
    baseEmotion = p.expression;
    replySelected = true;
    revision++;
    pending.push({ id: c.id, status: "started" });
  } catch (e) {
    bridge?.ack(JSON.stringify({ id: c.id, ok: false, error: String(e), ready }));
  }
}
function updateMotion(dt) {
  if (busy()) {
    speechEngage = 0;
    for (const [id, v] of Object.entries(singPose)) set(id, v);
    const remaining = singer.update(dt, musicActive);
    if (musicActive && !busy()) {
      startMusic();
      singer.update(remaining, true);
    }
    set("ParamCollarFollow", (get("ParamAngleX") - get("ParamBodyAngleX")) / 20);
    return;
  }
  ordinaryTime += dt;
  if (action && ordinaryTime >= action.ends_at) {
    if (action.motion === "worry_rub") worryRestUntil = 0;
    lastAction = { ...action, status: "completed" };
    action = null;
    revision++;
  }
  const t = ordinaryTime, smoothing = 1 - Math.exp(-dt / 0.16);
  const manualActive = manual.active && performance.now() - manual.at < 350;
  const name = state === "thinking" && !replySelected ? "thinking" : ordinaryTime < worryRestUntil ? "worry" : baseEmotion;
  const talking = speaking && performance.now() - audioAt < 250;
  lifeOut = life.update(dt, {
    companionManaged: !!companion,
    emotion: name,
    speaking: talking,
    audioLevel,
    listening: state === "listening",
    free: state === "idle" && !talking && !action && !manualActive
  });
  const awake = lifeOut.status.mode === "awake" && lifeOut.status.drowsy < 0.25;
  const quiet = state === "idle" && !talking && !manualActive && awake;
  if (action?.origin === "idle" && (!quiet || name !== "worry")) releaseHands();
  if (nativeMotions.has("worry_rub") && worryIdle.tick(dt, name === "worry", quiet && !action && !returning)) {
    beginAction("idle-worry-" + ++revision, { motion: "worry_rub", expression: "worry", look: "center", intensity: 0.82, hold_ms: 300 }, "idle");
  }
  const authored = !!action && nativeMotions.has(action.motion);
  set("ParamBreath", lifeOut.breath);
  set("ParamShoulderY", lifeOut.shoulder);
  const drift = companion && !authored ? 0.55 : 1;
  set("ParamAngleX", 3 * drift * Math.sin(t * 0.55) + lifeOut.headX);
  set("ParamAngleY", 1.8 * drift * Math.sin(t * 0.41) + lifeOut.headY);
  set("ParamAngleZ", 0.65 * drift * Math.sin(t * 0.65) + lifeOut.headZ);
  set("ParamBodyAngleX", 1.3 * Math.sin(t * 0.6));
  set("ParamEyeLOpen", lifeOut.eye);
  set("ParamEyeROpen", lifeOut.eye);
  set("ParamBrowLY", lifeOut.brow);
  set("ParamBrowRY", lifeOut.brow);
  gestureWeight += ((action?.intensity ?? 0) - gestureWeight) * smoothing;
  const target = looks[action?.look || "center"];
  for (let i = 0; i < 2; i++) gestureTarget[i] += (target[i] - gestureTarget[i]) * smoothing;
  set("ParamEyeBallX", gestureTarget[0] * gestureWeight + lifeOut.eyeX);
  set("ParamEyeBallY", gestureTarget[1] * gestureWeight + lifeOut.eyeY);
  set("ParamAngleX", get("ParamAngleX") + gestureTarget[0] * 9 * gestureWeight);
  set("ParamAngleY", get("ParamAngleY") + gestureTarget[1] * 7 * gestureWeight);
  if (action) {
    const a = Math.min(2, t - action.started_at), envelope = Math.sin(Math.PI * a / 2) ** 2;
    if (action.motion === "nod") set("ParamAngleY", get("ParamAngleY") + 10 * Math.sin(a * Math.PI * 2) * envelope * action.intensity);
    if (action.motion === "shake") set("ParamAngleX", get("ParamAngleX") + 16 * Math.sin(a * Math.PI * 2) * envelope * action.intensity);
    if (action.motion === "blink" && a < 0.3) {
      const lid = Math.min(1, Math.abs(a - 0.15) / 0.1);
      set("ParamEyeLOpen", lid);
      set("ParamEyeROpen", lid);
    }
    const held = t - action.started_at, span2 = action.ends_at - action.started_at, k2 = action.intensity;
    const dir = action.look === "left" ? -1 : 1, env = holdEnvelope(held, span2, 0.4, 0.5);
    if (action.motion === "tilt") {
      set("ParamAngleZ", get("ParamAngleZ") + 8 * dir * env * k2);
      set("ParamAngleX", get("ParamAngleX") + 3 * dir * env * k2);
    }
    if (action.motion === "look_away") {
      set("ParamAngleX", get("ParamAngleX") - 11 * dir * env * k2);
      set("ParamAngleZ", get("ParamAngleZ") + 4 * dir * env * k2);
      set("ParamAngleY", get("ParamAngleY") - 2 * env * k2);
      set("ParamEyeBallX", get("ParamEyeBallX") - 0.3 * dir * env);
      set("ParamEyeBallY", get("ParamEyeBallY") - 0.15 * env);
    }
    if (action.motion === "wink" && held < 0.5) {
      const lid = 1 - holdEnvelope(held, 0.5, 0.12, 0.2), eye = dir < 0 ? "ParamEyeLOpen" : "ParamEyeROpen";
      set(eye, get(eye) * lid);
      set("ParamAngleZ", get("ParamAngleZ") + 3 * dir * (1 - lid) * k2);
    }
    if (action.motion === "sigh" && held < 3.4) {
      const s = sighPose(held / 3.4);
      set("ParamBreath", get("ParamBreath") + (s.breath ?? 0) * k2);
      set("ParamShoulderY", get("ParamShoulderY") + (s.shoulder ?? 0) * k2);
      set("ParamAngleY", get("ParamAngleY") + (s.headY ?? 0) * k2);
      for (const id of ["ParamEyeLOpen", "ParamEyeROpen"]) set(id, get(id) * (1 - (1 - (s.eye ?? 1)) * k2));
    }
  }
  const armTarget = action && !authored && ARM_POSES[action.motion] ? ARM_POSES[action.motion] * holdEnvelope(t - action.started_at, action.ends_at - action.started_at, 0.8, 0.8) : 0;
  armValue += (armTarget - armValue) * (1 - Math.exp(-dt / 0.18));
  if (armValue > 1e-3) set("ParamArmAction", armValue);
  if (authored) {
    nativeManager?.updateMotion(user.getModel(), dt);
    nativeArm = get("ParamArmAction");
    if (action.motion === "hug") {
      const relaxed = 1 - 0.22 * holdEnvelope(t - action.started_at - 2.5, 3.1, 0.9, 1);
      for (const id of ["ParamEyeLOpen", "ParamEyeROpen"]) set(id, get(id) * relaxed);
    }
  } else {
    nativeManager = null;
    if (returning) {
      const v = returning(dt);
      if (v === null) returning = null;
      else set("ParamArmAction", v);
    }
  }
  if (chibiGestures) {
    blendChibiExit(dt);
    const age = action?.motion === "happy_hop" ? t - action.started_at : -1;
    const bump2 = (x, width) => x > 0 && x < width ? Math.sin(Math.PI * x / width) ** 2 : 0;
    const target2 = 0.03 * bump2(age, 0.38) + 0.025 * bump2(age - 0.65, 0.29);
    hopSquash += (target2 - hopSquash) * (1 - Math.exp(-dt / 0.025));
  }
  manualWeight += ((manualActive ? 1 : 0) - manualWeight) * (1 - Math.exp(-dt / (manualActive ? 0.12 : 0.25)));
  for (const [id, v] of Object.entries({ ParamEyeBallX: manual.x * 0.65, ParamEyeBallY: manual.y * 0.4, ParamAngleX: manual.x * 16, ParamAngleY: manual.y * 10, ParamAngleZ: 0 })) set(id, get(id) * (1 - manualWeight) + v * manualWeight);
  emotion.setEmotion(name);
  if (state === "thinking" && !replySelected && thought && !thought.state.running) thought.start();
  thought?.update(dt);
  if (companion && !authored && !returning) {
    companion.step(dt, { state, action, ordinaryTime, manual: manualActive, speaking: talking, life: lifeOut.status }, get, set);
    if (action?.motion === "share_joy") armValue = get("ParamArmAction");
  } else if (companion) {
    companion.clear();
  }
  emotion.update(dt);
  if (!authored) companion?.face(name, get, set);
  for (const [id, [lo, hi]] of Object.entries(headRange)) set(id, softLimit(get(id), lo, hi));
  const follow2 = 1 - Math.exp(-dt / 0.3);
  const limit = (v) => Math.max(-6, Math.min(6, v));
  bodyFollowX += (get("ParamAngleX") * 0.4 - bodyFollowX) * follow2;
  bodyFollowZ += (get("ParamAngleZ") * 0.6 + get("ParamAngleX") * 0.2 - bodyFollowZ) * follow2;
  set("ParamBodyAngleX", limit(get("ParamBodyAngleX") + bodyFollowX));
  set("ParamBodyAngleZ", limit(get("ParamBodyAngleZ") + bodyFollowZ + 0.6 * Math.sin(t * 0.37)));
  set("ParamCollarFollow", (get("ParamAngleX") - get("ParamBodyAngleX")) / 20);
  const fresh = speaking && performance.now() - audioAt < 250;
  const targetMouth = speaking ? fresh ? audioLevel : 0 : emotion.restMouthOpen;
  mouth += (targetMouth - mouth) * (1 - Math.exp(-dt / (speaking ? targetMouth > mouth ? 0.018 : 0.055 : 0.1)));
  const useShape = fresh && !!shapeTarget;
  shapeWeight += ((useShape ? 1 : 0) - shapeWeight) * (1 - Math.exp(-dt / (useShape ? 0.08 : 0.15)));
  for (let i = 0; i < 2; i++) shapeNow[i] += ((useShape && shapeTarget ? shapeTarget[i] : 0) - shapeNow[i]) * (1 - Math.exp(-dt / 0.06));
  const ownMouth = Math.abs(get("ParamAngryFocus")) > 1e-3 || Math.abs(get("ParamMouthProfile")) > 0.01 || get("ParamDislikeShape") > 0.01;
  const frown = get("ParamMouthForm") < -0.4;
  const k = ownMouth ? 0 : shapeWeight * (frown ? 0.6 : 1), [open, front] = shapeNow;
  if (k > 1e-3) {
    const opened = Math.max(open, 0), round = Math.max(0, -front - 0.5 * opened);
    const baseHeight = get("ParamMouthHeight"), heightRoom = baseHeight > 0.3 ? 0.3 : 1;
    set("ParamMouthWidth", get("ParamMouthWidth") + (0.5 * Math.max(front, 0) + 0.2 * opened * (1 - round) - 0.45 * round) * k);
    set("ParamMouthHeight", baseHeight + ((0.25 * opened - 0.1 * round) * heightRoom - 0.3 * Math.max(front, 0)) * k);
    set("ParamMouthProfile", get("ParamMouthProfile") - 0.8 * round * k);
  }
  set("ParamMouthOpenY", mouth * (1 + (0.2 * open - 0.1) * k));
  if (paramById.has("ParamSpeechEngage")) {
    const voice = talking && (name === "surprised" || name === "cry");
    speechEngage += ((voice ? 1 : 0) - speechEngage) * (1 - Math.exp(-dt / (voice ? 0.075 : 0.15)));
    set("ParamSpeechEngage", speechEngage);
  }
  if (query.get("debug") === "1" && Number.isFinite(w.__eyeOverride)) {
    set("ParamEyeLOpen", w.__eyeOverride);
    set("ParamEyeROpen", w.__eyeOverride);
  }
}
async function buffer(url) {
  const r = await fetch(url);
  if (!r.ok) throw Error(`${r.status} ${url}`);
  return r.arrayBuffer();
}
function fail(e) {
  ready = false;
  document.querySelector("#error").textContent = "Live2D: " + String(e);
  bridge?.report(JSON.stringify({ ok: false, ready: false, error: String(e) }));
}
function scheduleFrame() {
  if (!ready) return;
  if (animationHandle !== null) {
    cancelAnimationFrame(animationHandle);
    animationHandle = null;
  }
  if (timerHandle !== null) {
    clearTimeout(timerHandle);
    timerHandle = null;
  }
  if (renderVisible && !document.hidden) animationHandle = requestAnimationFrame(frame);
  else timerHandle = setTimeout(() => frame(performance.now()), 1e3 / frameLimit.hiddenFps);
}
function frame(now) {
  try {
    if (!frameLimit.due(now, renderVisible && !document.hidden)) {
      scheduleFrame();
      return;
    }
    const frameDt = Math.max(0, (now - last) / 1e3);
    emotion.restoreMouthLayers();
    advance(frameDt);
    last = now;
    const m = user.getModel();
    m.update();
    secondary.apply(query.get("debug") === "1" ? w.__secondaryOverride : void 0);
    const hugVoice = action?.motion === "hug" && speaking && performance.now() - audioAt < 250 ? audioLevel : 0;
    holdHugHands?.(get("ParamArmAction"), frameDt, hugVoice);
    if (Math.abs(get("ParamAngryFocus")) < 1e-3 && !(query.get("debug") === "1" && query.get("noeyeswap") === "1")) eyeSwap.apply();
    emotion.finishMouthLayers(frameDt, (singer?.state ?? "idle") !== "idle");
    if (query.get("debug") === "1") w.__debugPostUpdate?.(m);
    const ratio = Math.min(devicePixelRatio, 2), width = Math.max(1, Math.round(canvas.clientWidth * ratio)), height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    let fw = bounds.width * 1.12, fh = bounds.height * 1.06;
    if (fw / fh > width / height) fh = fw * height / width;
    else fw = fh * width / height;
    const sx = 2 / fw, sy = 2 / fh, mat = new CubismMatrix44();
    mat.setMatrix(new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, 1, 0, -bounds.x * sx, -bounds.y * sy, 0, 1]));
    if (hopSquash > 1e-5) {
      const a = mat.getArray();
      a[0] *= 1 + hopSquash * 0.28;
      a[5] *= 1 - hopSquash;
      a[12] = -bounds.x * a[0];
      a[13] += (bounds.y - bounds.height / 2) * sy * hopSquash;
    }
    const renderer = user.getRenderer();
    renderer.setMvpMatrix(mat);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    renderer.setRenderState(null, [0, 0, width, height]);
    renderer.drawModel();
    renderedFrames++;
    if (gl.getError() !== gl.NO_ERROR) throw Error("WebGL draw error");
    w.live2dSnapshot = report();
    for (const ack of pending.splice(0)) bridge?.ack(JSON.stringify({ ...ack, ...w.live2dSnapshot, ok: true }));
    if (now - lastReport > 250) {
      lastReport = now;
      bridge?.report(JSON.stringify(w.live2dSnapshot));
    }
    scheduleFrame();
  } catch (e) {
    fail(e);
  }
}
async function main() {
  if (w.qt) await new Promise((resolve) => new w.QWebChannel(w.qt.webChannelTransport, (channel) => {
    bridge = channel.objects.petBridge;
    bridge.command.connect((s) => command(JSON.parse(s)));
    resolve();
  }));
  gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!gl) throw Error("WebGL unavailable");
  CubismFramework.startUp();
  CubismFramework.initialize();
  const url = new URL("../model/" + new URLSearchParams(location.search).get("model"), location.href);
  const settings = JSON.parse(new TextDecoder().decode(await buffer(url.href))), resource = (file) => new URL(file, url).href;
  user = new PetModel();
  user.loadModel(await buffer(resource(settings.FileReferences.Moc)), true);
  const m = user.getModel();
  for (let i = 0; i < m.getParameterCount(); i++) params.push({ index: i, id: m.getParameterId(i).getString(), default: m.getParameterDefaultValue(i), min: m.getParameterMinimumValue(i), max: m.getParameterMaximumValue(i) });
  for (const p of params) paramById.set(p.id, p);
  secondary = createSecondaryMotion({ model: m, params, specs: [
    // Breath/shoulder keyforms scaled x1.8 (seams checked at x2, arms down and holding the mic;
    // other arm poses deviate at most ~2 canvas px at the fingers, hair under 0.2 px).
    { id: "ParamBreath", gain: 1.8 },
    { id: "ParamShoulderY", gain: 1.8 },
    { id: "ParamCollarFollow", gain: 5 },
    { id: "ParamBowSway", type: "swing", maxDegrees: 14, rigid: 0.3, drawables: ["ArtMeshTopwearL5", "ArtMeshTopwearL6", "ArtMeshTopwearL7", "ArtMeshTopwearR3", "ArtMeshTopwearR4"] }
  ] });
  m.update();
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  for (let i = 0; i < m.getDrawableCount(); i++) {
    if (m.getDrawableOpacity(i) < 0.01) continue;
    const v = m.getDrawableVertices(i);
    for (let j = 0; j < v.length; j += 2) {
      xmin = Math.min(xmin, v[j]);
      xmax = Math.max(xmax, v[j]);
      ymin = Math.min(ymin, v[j + 1]);
      ymax = Math.max(ymax, v[j + 1]);
    }
  }
  bounds = { x: (xmin + xmax) / 2, y: (ymin + ymax) / 2, width: xmax - xmin, height: ymax - ymin };
  user.createRenderer(void 0, void 0, mouthMaskBufferCount(m));
  const renderer = user.getRenderer();
  renderer.startUp(gl);
  renderer.setIsPremultipliedAlpha(true);
  preserveMouthMaskLayout(renderer, m);
  for (let i = 0; i < settings.FileReferences.Textures.length; i++) {
    const im = new Image();
    im.src = resource(settings.FileReferences.Textures[i]);
    await im.decode();
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    renderer.bindTexture(i, tex);
  }
  renderer.loadShaders(new URL("vendor/Framework/Shaders/WebGL/", location.href).href);
  const pd = await buffer(resource(settings.FileReferences.Physics));
  user.loadPhysics(pd, pd.byteLength);
  const physics = JSON.parse(new TextDecoder().decode(pd));
  physicsOutputs = [...new Set(physics.PhysicsSettings.flatMap((s) => s.Output.map((o) => o.Destination.Id)))];
  contract = JSON.parse(new TextDecoder().decode(await buffer(resource("emotion-contract.json"))));
  holdHugHands = createHugHandHold(m, contract.hugHandHold, () => get("ParamArmAction"), (arm) => set("ParamArmAction", arm));
  capabilities.expressions = contract.expressions.map((e) => e.name);
  chibiGestures = !!settings.FileReferences.Motions?.TiptoeWave && paramById.has("ParamArmRaise");
  const nativeGroups = { WaveHello: "wave", WorryRub: "worry_rub", Hug: "hug" };
  if (chibiGestures) Object.assign(nativeGroups, {
    TiptoeWave: "tiptoe_wave",
    ShyPeek: "shy_peek",
    HappyHop: "happy_hop",
    WaveRight: "wave",
    WaveLeft: "leftWave",
    Cheeks: "cheek_cup",
    HandsClasp: "hands_clasp"
  });
  for (const [group, name] of Object.entries(nativeGroups)) {
    const file = settings.FileReferences.Motions?.[group]?.[0]?.File;
    if (!file) continue;
    const data = await buffer(resource(file));
    const clip = CubismMotion.create(data, data.byteLength, void 0, void 0, true);
    clip.setLoop(false);
    clip.setFadeInTime(0);
    clip.setFadeOutTime(0);
    clip.setEffectIds([], []);
    if (name === "leftWave") {
      leftWave = clip;
      continue;
    }
    if (chibiGestures && name === "hands_clasp") {
      for (const alias of ["hands_fold", "hands_pray"]) {
        nativeMotions.set(alias, clip);
        MOTION_SECONDS[alias] = clip.getDuration();
      }
    }
    nativeMotions.set(name, clip);
    MOTION_SECONDS[name] = clip.getDuration();
    capabilities.motions = Object.keys(MOTION_SECONDS);
    capabilities.unsupported = capabilities.unsupported.filter((other) => other !== name);
  }
  if (paramById.get("ParamArmAction")?.min <= -16 && settings.FileReferences.Motions?.WaveHello) {
    companion = createCompanionController();
    fabric = createFabricFollow();
    Object.assign(MOTION_SECONDS, companionMotions);
    capabilities.motions = Object.keys(MOTION_SECONDS);
  }
  headRange = contract.recommendedHeadRange ?? {};
  const debugLife = query.get("debug") === "1" ? { drowsyAfter: Number(query.get("drowsy_after")) || null, sleepAfter: Number(query.get("sleep_after")) || null } : {};
  life = createLifeController(debugLife);
  eyeSwap = createEyeSwap({ model: m, params });
  if (query.get("debug") === "1") w.__eyeSwapDrawables = eyeSwap.drawables;
  const expressions = /* @__PURE__ */ new Map();
  for (const entry of contract.expressions) {
    const data = await buffer(resource(entry.file));
    expressions.set(entry.name, CubismExpressionMotion.create(data, data.byteLength));
  }
  if (contract.thinkingAction) {
    const data = await buffer(resource(contract.thinkingAction.file));
    const motion = CubismMotion.create(data, data.byteLength, void 0, void 0, true);
    motion.setLoop(false);
    motion.setEffectIds([], []);
    thought = createThoughtController({ model: m, manager: new CubismMotionManager(), motion, exitFade: contract.thinkingAction.exitFadeSeconds });
  }
  emotion = createEmotionController({ model: m, contract, manager: new CubismExpressionMotionManager(), motions: expressions, onChange: ({ name }) => {
    if (name === "thinking") thought?.start();
    else thought?.cancel();
  } });
  const singContract = JSON.parse(new TextDecoder().decode(await buffer(resource("sing.action.json")))), motionData = {};
  for (const [key, file] of Object.entries(singContract.resources)) motionData[key] = JSON.parse(new TextDecoder().decode(await buffer(resource(String(file)))));
  const singingGroups = { solo_line: "SoloLine", thanks: "StageThanks" };
  if (Object.values(singingGroups).every((group) => settings.FileReferences.Motions?.[group]?.[0]?.File)) {
    for (const [name, group] of Object.entries(singingGroups)) {
      const file = settings.FileReferences.Motions[group][0].File;
      motionData[name] = JSON.parse(new TextDecoder().decode(await buffer(resource(file))));
      capabilities.sing_commands.push(name);
    }
  }
  singer = createSingingController({ model: m, manager: new CubismMotionManager(), contract: singContract, motionData, getId: (id) => CubismFramework.getIdManager().getId(id), createMotion: (doc) => {
    const data = new TextEncoder().encode(JSON.stringify(doc));
    return CubismMotion.create(data.buffer, data.byteLength, void 0, void 0, true);
  } });
  advance = createFrameDriver({
    resetBase: () => {
      for (const p of params) m.setParameterValueByIndex(p.index, p.default);
    },
    updateMotion,
    stabilizePhysics: () => {
      resetPhysics = true;
    },
    updatePhysics: (dt) => {
      const initializing = resetPhysics;
      const tails = action?.motion === "happy_hop" || action?.motion === "tiptoe_wave" ? [get("ParamRibbonSway"), get("ParamSkirtSway")] : null;
      user.physics(dt, resetPhysics);
      resetPhysics = false;
      for (const id of physicsOutputs) {
        const limit = id === "ParamEyeBallForm" || id === "ParamTearSway" ? 1 : 0.6;
        set(id, Math.max(-limit, Math.min(limit, get(id))));
      }
      if (tails) {
        set("ParamRibbonSway", get("ParamRibbonSway") + tails[0]);
        set("ParamSkirtSway", get("ParamSkirtSway") + tails[1]);
      }
      if (fabric) fabric(dt, get, set, initializing || busy() || action?.motion === "wave");
    }
  });
  ready = true;
  w.live2d = { command, snapshot: report };
  w.live2dSnapshot = report();
  bridge?.report(JSON.stringify(report()));
  last = performance.now();
  scheduleFrame();
}
document.addEventListener("visibilitychange", scheduleFrame);
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  fail("WebGL context lost; reload required");
});
main().catch(fail);
