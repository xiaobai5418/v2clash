/**
 * VMess 协议解析器
 * 格式: vmess://base64编码的JSON
 */
const VmessParser = {
  /**
   * 解析 vmess:// 链接
   * @param {string} link - vmess:// 开头的链接
   * @returns {object|null} 解析后的节点对象
   */
  parse(link) {
    try {
      // 去掉 vmess:// 前缀
      const base64Str = link.replace('vmess://', '').trim();

      // Base64 解码
      const jsonStr = this.base64Decode(base64Str);
      const data = JSON.parse(jsonStr);

      // 验证必要字段
      if (!data.add || !data.port || !data.id) {
        console.warn('VMess 链接缺少必要字段:', link);
        return null;
      }

      // 构建节点对象
      return {
        name: data.ps || `${data.add}:${data.port}`,
        type: 'vmess',
        server: data.add,
        port: parseInt(data.port),
        uuid: data.id,
        alterId: parseInt(data.aid) || 0,
        cipher: data.scy || 'auto',
        tls: data.tls === 'tls',
        servername: data.sni || data.host || '',
        network: data.net || 'tcp',
        'ws-opts': data.net === 'ws' ? {
          path: data.path || '/',
          headers: data.host ? { Host: data.host } : {}
        } : undefined,
        'h2-opts': data.net === 'h2' ? {
          path: data.path || '/',
          host: data.host ? [data.host] : []
        } : undefined,
        'grpc-opts': data.net === 'grpc' ? {
          'grpc-service-name': data.path || ''
        } : undefined
      };
    } catch (e) {
      console.error('VMess 解析失败:', e.message, link);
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
    return decodeURIComponent(atob(base64).split('').map(c =>
      '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    ).join(''));
  }
};
