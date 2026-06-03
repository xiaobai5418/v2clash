/**
 * Shadowsocks 协议解析器
 * 格式: ss://base64(method:password)@server:port#name
 * 或: ss://base64(method:password@server:port)#name
 */
const SSParser = {
  /**
   * 解析 ss:// 链接
   * @param {string} link - ss:// 开头的链接
   * @returns {object|null} 解析后的节点对象
   */
  parse(link) {
    try {
      const url = new URL(link);

      // 验证必要字段
      if (!url.hostname) {
        console.warn('SS 链接格式错误:', link);
        return null;
      }

      let method, password, server, port;

      // 判断是哪种格式
      if (url.username) {
        // 格式1: ss://base64(method:password)@server:port#name
        const userInfo = this.base64Decode(url.username);
        const parts = userInfo.split(':');
        if (parts.length < 2) {
          console.warn('SS 链接用户信息格式错误:', link);
          return null;
        }
        method = parts[0];
        password = parts.slice(1).join(':'); // 密码可能包含冒号
        server = url.hostname;
        port = parseInt(url.port);
      } else {
        // 格式2: ss://base64(method:password@server:port)#name
        const decoded = this.base64Decode(link.replace('ss://', '').split('#')[0]);
        const match = decoded.match(/^(.+?):(.+)@(.+):(\d+)$/);
        if (!match) {
          console.warn('SS 链接格式无法识别:', link);
          return null;
        }
        method = match[1];
        password = match[2];
        server = match[3];
        port = parseInt(match[4]);
      }

      // 验证必要字段
      if (!method || !password || !server || !port) {
        console.warn('SS 链接缺少必要字段:', link);
        return null;
      }

      return {
        name: decodeURIComponent(url.hash.slice(1)) || `${server}:${port}`,
        type: 'ss',
        server: server,
        port: port,
        cipher: method,
        password: password
      };
    } catch (e) {
      console.error('SS 解析失败:', e.message, link);
      return null;
    }
  },

  /**
   * Base64 解码（支持 URL 安全的 Base64）
   */
  base64Decode(str) {
    // 替换 URL 安全字符
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    // 补齐 padding
    const pad = base64.length % 4;
    if (pad) {
      base64 += '='.repeat(4 - pad);
    }
    return atob(base64);
  }
};
