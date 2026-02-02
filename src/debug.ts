import { OrgChart } from './orgChart';

const chart = new OrgChart();
chart.addNode({ id: '1', name: 'Root' });
chart.addNode({ id: '2', name: 'Child 1', parentIds: ['1'] });
chart.addNode({ id: '3', name: 'Child 2', parentIds: ['1'] });
console.log('Get Child Ids:', chart.getChildIds('1'));
console.log('Get Child Nodes:', chart.getChildren('1'));
console.log('Get Parent Ids:', chart.getParentIds('2'));
console.log('Get Parent Nodes:', chart.getParents('2'));
