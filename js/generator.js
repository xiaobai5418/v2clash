/**
 * Clash YAML 配置生成器
 */
const ClashGenerator = {
  /**
   * 生成完整的 Clash 配置
   * @param {Array} nodes - 节点列表
   * @param {object} options - 配置选项
   * @returns {string} YAML 字符串
   */
  generate(nodes, options = {}) {
    const groupType = options.groupType || 'select';
    const addRules = options.addRules !== false;

    let yaml = '';

    // 基础配置
    yaml += 'mixed-port: 7890\n';
    yaml += 'allow-lan: false\n';
    yaml += 'mode: rule\n';
    yaml += 'log-level: info\n';
    yaml += '\n';

    // 代理节点
    yaml += 'proxies:\n';
    nodes.forEach(node => {
      yaml += this.generateNode(node);
    });
    yaml += '\n';

    // 代理组
    yaml += 'proxy-groups:\n';
    yaml += this.generateProxyGroup(nodes, groupType);
    yaml += '\n';

    // 规则
    if (addRules) {
      yaml += 'rules:\n';
      yaml += this.generateRules();
    }

    return yaml;
  },

  /**
   * 生成单个节点配置
   */
  generateNode(node) {
    let yaml = `  - name: "${node.name}"\n`;
    yaml += `    type: ${node.type}\n`;
    yaml += `    server: ${node.server}\n`;
    yaml += `    port: ${node.port}\n`;

    switch (node.type) {
      case 'vmess':
        yaml += `    uuid: ${node.uuid}\n`;
        yaml += `    alterId: ${node.alterId}\n`;
        yaml += `    cipher: ${node.cipher}\n`;
        if (node.tls) {
          yaml += `    tls: true\n`;
          if (node.servername) {
            yaml += `    servername: ${node.servername}\n`;
          }
        }
        if (node.network && node.network !== 'tcp') {
          yaml += `    network: ${node.network}\n`;
          if (node.network === 'ws' && node['ws-opts']) {
            yaml += `    ws-opts:\n`;
            yaml += `      path: ${node['ws-opts'].path}\n`;
            if (node['ws-opts'].headers && node['ws-opts'].headers.Host) {
              yaml += `      headers:\n`;
              yaml += `        Host: ${node['ws-opts'].headers.Host}\n`;
            }
          }
        }
        break;

      case 'vless':
        yaml += `    uuid: ${node.uuid}\n`;
        if (node.flow) {
          yaml += `    flow: ${node.flow}\n`;
        }
        if (node.tls) {
          yaml += `    tls: true\n`;
          if (node.servername) {
            yaml += `    servername: ${node.servername}\n`;
          }
          if (node['reality-opts']) {
            yaml += `    reality-opts:\n`;
            yaml += `      public-key: ${node['reality-opts']['public-key']}\n`;
            if (node['reality-opts']['short-id']) {
              yaml += `      short-id: ${node['reality-opts']['short-id']}\n`;
            }
          }
          if (node['client-fingerprint']) {
            yaml += `    client-fingerprint: ${node['client-fingerprint']}\n`;
          }
        }
        if (node.network && node.network !== 'tcp') {
          yaml += `    network: ${node.network}\n`;
          if (node.network === 'ws' && node['ws-opts']) {
            yaml += `    ws-opts:\n`;
            yaml += `      path: ${node['ws-opts'].path}\n`;
            if (node['ws-opts'].headers && node['ws-opts'].headers.Host) {
              yaml += `      headers:\n`;
              yaml += `        Host: ${node['ws-opts'].headers.Host}\n`;
            }
          } else if (node.network === 'grpc' && node['grpc-opts']) {
            yaml += `    grpc-opts:\n`;
            yaml += `      grpc-service-name: ${node['grpc-opts']['grpc-service-name']}\n`;
          }
        }
        break;

      case 'trojan':
        yaml += `    password: ${node.password}\n`;
        if (node.sni) {
          yaml += `    sni: ${node.sni}\n`;
        }
        if (node.network && node.network !== 'tcp') {
          yaml += `    network: ${node.network}\n`;
          if (node.network === 'ws' && node['ws-opts']) {
            yaml += `    ws-opts:\n`;
            yaml += `      path: ${node['ws-opts'].path}\n`;
            if (node['ws-opts'].headers && node['ws-opts'].headers.Host) {
              yaml += `      headers:\n`;
              yaml += `        Host: ${node['ws-opts'].headers.Host}\n`;
            }
          } else if (node.network === 'grpc' && node['grpc-opts']) {
            yaml += `    grpc-opts:\n`;
            yaml += `      grpc-service-name: ${node['grpc-opts']['grpc-service-name']}\n`;
          }
        }
        break;

      case 'ss':
        yaml += `    cipher: ${node.cipher}\n`;
        yaml += `    password: ${node.password}\n`;
        break;
    }

    yaml += '\n';
    return yaml;
  },

  /**
   * 生成代理组配置
   */
  generateProxyGroup(nodes, groupType) {
    let yaml = `  - name: "Proxy"\n`;
    yaml += `    type: ${groupType}\n`;

    if (groupType !== 'select') {
      yaml += `    url: http://www.gstatic.com/generate_204\n`;
      yaml += `    interval: 300\n`;
    }

    yaml += `    proxies:\n`;
    nodes.forEach(node => {
      yaml += `      - "${node.name}"\n`;
    });

    return yaml;
  },

  /**
   * 生成分流规则
   */
  generateRules() {
    let rules = '';

    // 广告拦截（可选）
    rules += '  - DOMAIN-SUFFIX,adservice.google.com,REJECT\n';
    rules += '  - DOMAIN-SUFFIX,googleadservices.com,REJECT\n';
    rules += '\n';

    // 国内直连
    rules += '  - GEOIP,CN,DIRECT\n';

    // 常用国外服务走代理
    rules += '  - DOMAIN-SUFFIX,google.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,googleapis.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,youtube.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,facebook.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,twitter.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,instagram.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,github.com,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,telegram.org,Proxy\n';
    rules += '  - DOMAIN-SUFFIX,t.me,Proxy\n';
    rules += '\n';

    // 默认规则
    rules += '  - MATCH,Proxy\n';

    return rules;
  }
};
