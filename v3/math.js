const rand=n=>1+Math.floor(Math.random()*n), pick=a=>a[rand(a.length)-1]
const dots=n=>'🟡'.repeat(Math.min(n,5))+(n>5?'\n'+'🟡'.repeat(n-5):'')
function missions(g){
 const a=rand(5),b=rand(5),x=rand(8)+1,y=rand(8)+1,d=a+5,n=x*10+b,m=y*10+a,k=rand(3)+1
 const list=[]
 function add(icon,name,...tasks){
  const lessons=examples[name]
  if(!lessons || lessons.length!==tasks.length)throw Error('Check examples for '+name)
  list.push({icon,name,tasks,lessons})
 }
 const compare=(u,v)=>[u+'  ?  '+v,u>v?'＞':u<v?'＜':'=', 'The open side faces the larger number. Equal values use =.',['＞','＜','=']]
 const place=(unit,label)=>[ 'What is the value of the '+x+' in '+(x*unit+1).toLocaleString('en-US')+'?',x*unit,'Each '+label+' is worth '+unit+'.',[x,x*10,x*100,x*1000]]
 const area=['A '+x+' by '+y+' rectangle has how many unit squares?',x*y,'Multiply rows by squares per row.']
 const fence=['Fence a '+x+' m by '+y+' m garden. How many meters?',2*(x+y),'Add all four side lengths.']
 const shapes=['triangle','square','pentagon','hexagon'],s=rand(4)-1
 const shape=['Which shape has '+(s+3)+' straight sides?',shapes[s],'In order of sides, triangle (3), square (4), pentagon (5), hexagon (6).',shapes]
 const chart=['Moon rocks collected\nPip '+dots(a)+'\nZig '+dots(b)+'\nHow many altogether?',a+b,'Count both rows.']
 if(!g){
 add('123','Counting stars',[dots(a+b)+'\nHow many suns?',a+b,'Count each yellow circle once.'],['What comes next?\n'+(n-2)+', '+(n-1)+', ?',n,'Count up one.'],['How many stars in an empty box?',0,'Empty means none.'])
 add('≷','More or less',['Which number is bigger?',d,'Count up. The bigger number comes later.',[a,d]],['How many more to make 10?\n'+dots(d),10-d,'Count from '+d+' up to 10.'])
 add('+','Join & split',[dots(a)+'\n+\n'+dots(b),a+b,'Count both groups together.'],[dots(a+b)+'\nTake away '+b+'. How many stay?',a,'Cover '+b+' suns and count the rest.'])
 add('10','Teen numbers',['10 and '+x+' more make…',10+x,'One ten goes in front of the ones.'],['Split '+(a+b)+' into '+a+' and ?',b,'Count on from '+a+'.'])
 add('△','Shape hunt',shape,['Which solid rolls like a ball?','Sphere','Look for a round surface.',['Cube','Sphere','Pyramid']],['🌙\n🚀\nWhere is the moon?','Above','Look at the top.',['Above','Below']],['Two matching triangles made by cutting a square diagonally fit back into a…','Square','Undo the cut.',['Square','Circle']])
 add('▥','Sort & measure',chart,['A 🟩  B 🟩🟩\nWhich train is longer?','B','Compare the number of cars.',['A 🟩','B 🟩🟩'].map(t=>t[0])])
 }
 if(g===1){
 add('+','Space stories',['Pip finds '+d+' gems and wins '+b+' more. Total?',d+b,'Start at '+d+' and count on.'],[d+b+' − ? = '+d,b,'What do you add to '+d+'?'],[a+' + '+b+' + '+x,a+b+x,'Add two numbers first.'])
 add('10','Tens & ones',place(10,'ten'),compare(n,m),[n+' + 10',n+10,'Increase the tens digit by one.'],['After '+(99+x)+' comes…',100+x,'Count up one.'])
 add('◷','Time & length',['The hour hand is halfway from '+x+' to '+(x+1)+'. The minute hand points to 6.',x+':30','Half an hour is 30 minutes.',[x+':00',x+':30',(x+1)+':00']],['A pen spans '+d+' clips end to end. Length in clips?',d,'Each clip is one unit.'])
 add('▥','Picture graphs',chart,['Pip has '+d+' stars. Zig has '+b+'. How many more does Pip have?',d-b,'Subtract the smaller count.'])
 add('◩','Shapes & shares',shape,['Cut a square into 4 equal parts. Each is a…','Quarter','Four quarters make one whole.',['Half','Quarter','Whole']])
 }
 if(g===2){
 add('100','Hundreds',place(100,'hundred'),compare(n*10+a,m*10+b),[n*10+' + 100',n*10+100,'Add one hundred.'])
 add('±','Regrouping',[n+' + '+m,n+m,'Add ones and trade ten ones for a ten.'],[n+m+' − '+m,n,'Break a ten into ten ones if needed.'],['You win '+n+' gems, spend '+b+' and find '+a+'. Total?',n-b+a,'Subtract first, then add.'])
 add('⠿','Arrays & parity',[('🟣'.repeat(a)+'\n').repeat(b)+'How many?',a*b,'Add '+a+' for each row.'],[n+' is…',n%2?'Odd':'Even','Pairs leave one over for odd numbers.',['Odd','Even']])
 add('¢','Money & clocks',[a+' dimes and '+b+' nickels. How many cents?',10*a+5*b,'Dimes are 10¢ and nickels are 5¢.'],['Minute hand on '+x+'. How many minutes past the hour?',x*5,'Count by fives.'])
 add('↔','Length & data',chart,['A ribbon goes from '+a+' cm to '+n+' cm. Length in cm?',n-a,'Subtract the starting mark.'])
 add('△','Shapes & tiles',shape,area,['How many thirds make a whole?',3,'Three equal shares are thirds.'],['How many faces on a cube?',6,'Count top, bottom and four around the sides.'])
 }
 if(g===3){
 add('×','Times tables',[x+' × '+y,x*y,'Add '+x+' a total of '+y+' times.'],[x*y+' ÷ '+x,y,'What times '+x+' makes '+x*y+'?'],[x+' × '+a+'0',x*a*10,'Multiply first, then multiply by ten.'])
 add('±','Round & solve',['Round '+n+' to tens.',Math.round(n/10)*10,'Ones of 5 or more round up.'],[n*10+' − '+m,n*10-m,'Regroup one ten as ten ones.'],[x+' packs of '+y+' plus '+a+' loose gems. Total?',x*y+a,'Multiply then add.'])
 add('½','Fraction trails',[a+'/'+d+' = ?/'+(2*d),2*a,'Double both parts.'],['Step '+a+' of '+d+' equal steps from 0 to 1. Numerator?',a,'Count steps taken.'],[a+'/'+d+'  ?  '+b+'/'+d,compare(a,b)[1],'Same denominator? Compare the top numbers.',compare(a,b)[3]])
 add('▧','Shapes, area & perimeter',area,fence,shape)
 add('◷','Time & mass',[x+':15 to '+(x+1)+':05. Minutes?',50,'45 minutes to the next hour, then 5.'],[a+' bags weigh '+x+' kg each. Total kg?',a*x,'Add equal groups.'])
 add('▥','Scaled graphs',['Each 🌟 means '+x+' votes.\n'+'🌟'.repeat(a)+'\nVotes?',a*x,'Multiply symbols by votes per symbol.'])
 }
 if(g===4){
 add('×','Large numbers',place(1000,'thousand'),[n+' × '+m,n*m,'Multiply by '+y+' tens and '+a+' ones, then add.'],['Remainder of '+(n*x+1)+' ÷ '+x,1,'Find the largest multiple that fits.'])
 add('⁝','Factors & rules',['Which divides '+(x*2)+' evenly?',2,'Check the last digit.',[2,x*2+1,x*2+3]],['Next? '+a+', '+(a+x)+', '+(a+2*x),a+3*x,'Find the difference.'],[x+' is…',[2,3,5,7].includes(x)?'Prime':'Composite','Primes have exactly two factors.',['Prime','Composite']])
 add('⅔','Fraction power',[a+'/'+d+' + '+b+'/'+d+' = ?/'+d,a+b,'Add the numerators.'],[x+' × '+a+'/'+d+' = ?/'+d,x*a,'Multiply the numerator.'],[a+'/'+d+' = ?/'+(3*d),a*3,'Triple both parts.'])
 add('.1','Decimal zone',[x+'/10 = ?/100',10*x,'Ten hundredths make one tenth.'],compare('0.'+x,'0.0'+y))
 add('↔','Units & area',area,fence,[x+' feet in inches?',x*12,'12 inches per foot.'],[a+' liters in mL?',a*1000,'1000 mL per liter.'])
 add('∠','Angles & lines',['A right angle minus '+n%90+'°. Degrees left?',90-n%90,'A right angle measures 90°.'],['Which lines meet at 90°?','Perpendicular','Think of a square corner.',['Parallel','Perpendicular']],['Lines of symmetry in a square?',4,'Fold across middles and diagonals.'])
 }
 if(g===5){
 add('( )','Order & patterns',[a+' + '+x+' × '+y,a+x*y,'Multiply first.'],['('+a+' + '+x+') × '+y,(a+x)*y,'Solve parentheses first.'],['Two scores start at zero. One gains '+x+', the other '+(x*2)+' per round. Second score when first is '+(a*x)+'?',2*a*x,'The second grows twice as fast.'])
 add('÷','Multiply & divide',[n*10+' × '+m,n*m*10,'Multiply and then scale by ten.'],[n*m+' ÷ '+m,n,'Estimate in tens and check by multiplication.'])
 add('.01','Decimal lab',[n/10+' × '+m/10,n*m/100,'Multiply as integers. Restore two decimal places.'],[n/100+' + '+m/100,(n+m)/100,'Add hundredths.'],[n*x/10+' ÷ '+x,n/10,'Divide tenths by '+x+'.'],['Round 0.'+n+b+' to hundredths.',(n+(b>=5?1:0))/100,'Check the third decimal digit.'])
 add('⅜','Fraction kitchen',[a+'/2 + '+b+'/3 = ?/6',3*a+2*b,'Make sixths by multiplying by 3 and 2.'],[a+'/5 × '+b+'/6 = ?/30',a*b,'Multiply across.'],['How many 1/'+x+' cup scoops fill '+a+' cups?',a*x,'Each cup takes '+x+' scoops.'],['1/'+x+' ÷ '+y+' = 1/?',x*y,'Split each part into '+y+' smaller pieces.'])
 add('▣','Geometry & units',['Box dimensions '+x+' × '+a+' × '+b+' cm. Volume in cm³?',x*a*b,'Multiply base area by height.'],[n/10+' km in meters?',n*100,'Multiply by 1,000.'],['Every square belongs to which group?','Rectangles','Count four right angles.',['Rectangles','Triangles','Pentagons']])
 add('⌖','Coordinate quest',['Start at (0, 0). Move '+x+' right and '+y+' up. New point?','('+x+', '+y+')','Horizontal first, then vertical.',['('+x+', '+y+')','(0, '+y+')','('+x+', 0)']])
 }
 if(g>=3)add('▥','Line plots',['Lengths in feet\n¼   '+'●'.repeat(a)+'\n½   '+'●'.repeat(b)+'\nHow many measured ½ foot?',b,'Count dots beside ½.'],['Lengths in feet\n¼   '+'●'.repeat(a)+'\n½   '+'●'.repeat(b)+'\nTotal in quarter feet?',a+2*b,'Each half counts as two quarters.'])
 if(!g)add('↗','Count by tens',[10*x+', '+(10*x+10)+', '+(10*x+20)+', ?',10*x+30,'Add ten more.'])
 if(g===1)add('=','Balance the sums',[a+' + '+b+' = ? + '+a,b,'Switch the order of the two addends.'],[n+' + '+a,n+a,'Count on by ones.'],[10*x+' − 10',10*x-10,'Remove one ten.'])
 if(g===2)add('⁝','Skip counting',[n*5+', '+(n+1)*5+', ?',(n+2)*5,'Jump by five each time.'])
 if(g===3)add('□','Missing numbers',[x+' × ? = '+x*y,y,'Divide the product by the known factor.'],[x+' × ('+a+' + '+b+') = '+x*a+' + ?',x*b,'Multiply both parts by '+x+'.'])
 if(g===4)add('≷','Compare & convert',[a+'/6  ?  '+b+'/12',compare(2*a,b)[1],'Double both parts of the first fraction.',compare(a,b)[3]],[x+' times as many as '+n+' is…',x*n,'Multiply the two numbers.'],[n+' yards in feet?',n*3,'Three feet per yard.'])
 if(g===5)add('−','Fraction stories',['Pip has '+x+' whole pies and shares half a pie. How many half pies remain?',2*x-1,'Each whole has two halves.'],['Is '+x+' × 2/3 greater or less than '+x+'?','Less','Two thirds is less than one.',['Greater','Less']],[x+'/2 − 1/3 = ?/6',3*x-2,'Use sixths. One third is two sixths.'])
 return list
}
