/**
 * VLESS 协议解析器
 * 格式: vless://uuid@server:port?params#name
 */
const VlessParser = {
  /**
   * 解析 vless:// 链接
   * @param {string} link - vless:// 开头的链接
   * @returns {object|null} 解析后的节点对象
   */
  parse(link) {
    try {
      const url = new URL(link);
      const params = url.searchParams;

      // 验证必要字段
      if (!url.username || !url.hostname || !url.port) {
        console.warn('VLESS 链接缺少必要字段:', link);
        return null;
      }

      const security = params.get('security') || 'none';
      const network = params.get('type') || 'tcp';

      // 构建节点对象
      const node = {
        name: decodeURIComponent(url.hash.slice(1)) || `${url.hostname}:${url.port}`,
        type: 'vless',
        server: url.hostname,
        port: parseInt(url.port),
        uuid: url.username,
        tls: security === 'tls',
        servername: params.get('sni') || params.get('host') || '',
        network: network,
        flow: params.get('flow') || ''
      };

      // 根据传输协议添加配置
      if (network === 'ws') {
        node['ws-opts'] = {
          path: params.get('path') || '/',
          headers: params.get('host') ? { Host: params.get('host') } : {}
        };
      } else if (network === 'h2') {
        node['h2-opts'] = {
          path: params.get('path') || '/',
          host: params.get('host') ? [params.get('host')] : []
        };
      } else if (network === 'grpc') {
        node['grpc-opts'] = {
          'grpc-service-name': params.get('serviceName') || ''
        };
      }

      // Reality 支持
      if (params.get('security') === 'reality') {
        node.tls = true;
        node['reality-opts'] = {
          'public-key': params.get('pbk') || '',
          'short-id': params.get('sid') || ''
        };
        node['client-fingerprint'] = params.get('fp') || 'chrome';
      }

      return node;
    } catch (e) {
      console.error('VLESS 解析失败:', e.message, link);
      return null;
    }
  }
};
