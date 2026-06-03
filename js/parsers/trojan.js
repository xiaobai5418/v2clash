/**
 * Trojan 协议解析器
 * 格式: trojan://password@server:port?params#name
 */
const TrojanParser = {
  /**
   * 解析 trojan:// 链接
   * @param {string} link - trojan:// 开头的链接
   * @returns {object|null} 解析后的节点对象
   */
  parse(link) {
    try {
      const url = new URL(link);
      const params = url.searchParams;

      // 验证必要字段
      if (!url.username || !url.hostname || !url.port) {
        console.warn('Trojan 链接缺少必要字段:', link);
        return null;
      }

      const network = params.get('type') || 'tcp';

      // 构建节点对象
      const node = {
        name: decodeURIComponent(url.hash.slice(1)) || `${url.hostname}:${url.port}`,
        type: 'trojan',
        server: url.hostname,
        port: parseInt(url.port),
        password: url.username,
        sni: params.get('sni') || params.get('host') || '',
        network: network
      };

      // 根据传输协议添加配置
      if (network === 'ws') {
        node['ws-opts'] = {
          path: params.get('path') || '/',
          headers: params.get('host') ? { Host: params.get('host') } : {}
        };
      } else if (network === 'grpc') {
        node['grpc-opts'] = {
          'grpc-service-name': params.get('serviceName') || ''
        };
      }

      return node;
    } catch (e) {
      console.error('Trojan 解析失败:', e.message, link);
      return null;
    }
  }
};
