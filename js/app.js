/**
 * V2Clash 主逻辑
 */
const App = {
  nodes: [],

  init() {
    // 绑定事件
    document.getElementById('btn-parse').addEventListener('click', () => this.parse());
    document.getElementById('btn-clear').addEventListener('click', () => this.clear());
    document.getElementById('btn-select-all').addEventListener('click', () => this.selectAll());
    document.getElementById('btn-deselect-all').addEventListener('click', () => this.deselectAll());
    document.getElementById('btn-download').addEventListener('click', () => this.download());
    document.getElementById('group-type').addEventListener('change', () => this.updatePreview());
    document.getElementById('add-rules').addEventListener('change', () => this.updatePreview());

    // 支持粘贴事件自动解析
    document.getElementById('input').addEventListener('paste', () => {
      setTimeout(() => this.parse(), 100);
    });
  },

  /**
   * 解析输入的链接
   */
  parse() {
    const input = document.getElementById('input').value.trim();
    if (!input) {
      alert('请先粘贴节点链接');
      return;
    }

    this.nodes = [];
    const lines = this.extractLinks(input);
    let successCount = 0;

    lines.forEach(line => {
      const node = this.parseLink(line.trim());
      if (node) {
        this.nodes.push(node);
        successCount++;
      }
    });

    if (this.nodes.length === 0) {
      alert('未能解析出任何有效节点，请检查链接格式');
      return;
    }

    // 显示结果
    this.renderNodes();
    document.getElementById('result-section').classList.remove('hidden');
    document.getElementById('preview-section').classList.remove('hidden');
    document.getElementById('node-count').textContent = `(${successCount} 个节点)`;

    this.updatePreview();
  },

  /**
   * 提取链接（支持订阅内容和单个链接）
   */
  extractLinks(input) {
    const links = [];
    const lines = input.split(/[\n\r]+/);

    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      // 尝试 Base64 解码（订阅内容可能是 base64 编码的）
      if (!line.startsWith('vmess://') && !line.startsWith('vless://') &&
          !line.startsWith('trojan://') && !line.startsWith('ss://')) {
        try {
          const decoded = atob(line);
          if (decoded.includes('://')) {
            // 是 base64 编码的订阅内容
            const subLinks = decoded.split(/[\n\r]+/).filter(l => l.trim());
            links.push(...subLinks);
            continue;
          }
        } catch (e) {
          // 不是 base64，当作普通链接处理
        }
      }

      links.push(line);
    }

    return links;
  },

  /**
   * 解析单个链接
   */
  parseLink(link) {
    if (link.startsWith('vmess://')) {
      return VmessParser.parse(link);
    } else if (link.startsWith('vless://')) {
      return VlessParser.parse(link);
    } else if (link.startsWith('trojan://')) {
      return TrojanParser.parse(link);
    } else if (link.startsWith('ss://')) {
      return SSParser.parse(link);
    }
    return null;
  },

  /**
   * 渲染节点列表
   */
  renderNodes() {
    const container = document.getElementById('node-list');
    container.innerHTML = '';

    this.nodes.forEach((node, index) => {
      const div = document.createElement('div');
      div.className = 'node-item';
      div.innerHTML = `
        <input type="checkbox" checked data-index="${index}">
        <div class="node-info">
          <div class="node-name">${this.escapeHtml(node.name)}</div>
          <div class="node-detail">${node.server}:${node.port} | ${node.type.toUpperCase()}</div>
        </div>
        <span class="node-type type-${node.type}">${node.type.toUpperCase()}</span>
      `;
      container.appendChild(div);
    });

    // 添加复选框变化事件
    container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => this.updatePreview());
    });
  },

  /**
   * 全选
   */
  selectAll() {
    document.querySelectorAll('#node-list input[type="checkbox"]').forEach(cb => {
      cb.checked = true;
    });
    this.updatePreview();
  },

  /**
   * 取消全选
   */
  deselectAll() {
    document.querySelectorAll('#node-list input[type="checkbox"]').forEach(cb => {
      cb.checked = false;
    });
    this.updatePreview();
  },

  /**
   * 获取选中的节点
   */
  getSelectedNodes() {
    const selected = [];
    document.querySelectorAll('#node-list input[type="checkbox"]:checked').forEach(cb => {
      const index = parseInt(cb.dataset.index);
      if (this.nodes[index]) {
        selected.push(this.nodes[index]);
      }
    });
    return selected;
  },

  /**
   * 更新预览
   */
  updatePreview() {
    const selectedNodes = this.getSelectedNodes();
    const groupType = document.getElementById('group-type').value;
    const addRules = document.getElementById('add-rules').checked;

    if (selectedNodes.length === 0) {
      document.getElementById('preview').textContent = '# 未选择任何节点';
      return;
    }

    const yaml = ClashGenerator.generate(selectedNodes, { groupType, addRules });
    document.getElementById('preview').textContent = yaml;
  },

  /**
   * 下载配置文件
   */
  download() {
    const selectedNodes = this.getSelectedNodes();
    if (selectedNodes.length === 0) {
      alert('请至少选择一个节点');
      return;
    }

    const groupType = document.getElementById('group-type').value;
    const addRules = document.getElementById('add-rules').checked;
    const yaml = ClashGenerator.generate(selectedNodes, { groupType, addRules });

    // 创建下载
    const blob = new Blob([yaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.yaml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  /**
   * 清空
   */
  clear() {
    document.getElementById('input').value = '';
    document.getElementById('result-section').classList.add('hidden');
    document.getElementById('preview-section').classList.add('hidden');
    this.nodes = [];
  },

  /**
   * HTML 转义
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => App.init());
