from flask import Flask, render_template, request, jsonify
from tools_data import MOCK_TOOLS, CATEGORIES

app = Flask(__name__)

@app.route('/')
def index():
    active_tools = [t for t in MOCK_TOOLS if t['status'] == 'Active']
    featured_tools = [t for t in active_tools if t.get('featured', False)]
    return render_template('index.html', tools=active_tools, featured_tools=featured_tools, categories=CATEGORIES)

@app.route('/admin')
def admin():
    return render_template('admin.html', tools=MOCK_TOOLS, categories=CATEGORIES)

@app.route('/api/tools', methods=['POST'])
def add_tool():
    data = request.json
    new_tool = {
        "id": str(len(MOCK_TOOLS) + 1),
        "name": data['name'],
        "website": data['website'],
        "description": data['description'],
        "category": data['category'],
        "pricing": data['pricing'],
        "status": data['status'],
        "featured": data['featured'],
        "rating": data['rating']
    }
    MOCK_TOOLS.append(new_tool)
    return jsonify({"success": True, "tool": new_tool})

@app.route('/api/tools', methods=['PUT'])
def update_tool():
    data = request.json
    for tool in MOCK_TOOLS:
        if tool['id'] == data['id']:
            tool.update(data)
            return jsonify({"success": True, "tool": tool})
    return jsonify({"success": False}), 404

@app.route('/api/tools/<id>', methods=['DELETE'])
def delete_tool(id):
    global MOCK_TOOLS
    MOCK_TOOLS = [t for t in MOCK_TOOLS if t['id'] != id]
    return jsonify({"success": True})

if __name__ == '__main__':
    app.run(debug=True)
