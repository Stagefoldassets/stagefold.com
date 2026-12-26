'use strict';
// Production-only checkout. No customer ZIPs, credentials or payment data in git.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const ACCOUNT='acct_1UnC0ACHLflCsYNH';
const FLORAL_ARCHIVE_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA79g","filename":"Stagefold_Floral_Collection_Catalog.jpg","size":4170157});
const FLORAL_ARCHIVE_LISTING=Object.freeze({"id":"floral-archive","name":"The Floral Archive","era":"Mixed historical styles","category":"Wallpaper","material":"Pattern","price":9,"image":"/preview/floral-archive.jpg","desc":"24 small-scale floral wallpaper designs, from subdued botanical patterns to colorful chintz. Price $9.00 USD. Includes 24 × 120 inch panels, upscaled 300-DPI PNGs (7,200 × 36,000 px), simplified scalable vector SVGs, raster-backed SVGs, original artwork and horizontal repeat previews. Delivered in 12 ZIP volumes (approximately 1.06 GB total). Print proof recommended for close-view applications.","kind":"collection","members":[],"active":true});
const CHAIR_PREVIEW=Object.freeze({file:'id:PVbe0j3d8MEAAAAAAAA8jg',filename:'Amish_Shaker_Chair_Review.jpg',size:557052});
const CHAIR_LISTING=Object.freeze({"id":"amish-shaker-chair","name":"Amish Shaker Chair","era":"Shaker","category":"Furniture","room":"Dining","material":"Wood and rush","price":2.99,"image":"/preview/amish-shaker-chair-v2.jpg","desc":"A single 3D ladder-back chair with curved slats, turned posts and a woven rush seat. Open the native SketchUp (.skp) or Blender (.blend) model, or import FBX, COLLADA (.dae) or OBJ with its MTL file. The 18.8 MB ZIP also includes JPG and PNG textures and views, SketchUp Ruby scripts (.rb), JSON data and a TXT guide.","kind":"collection","members":[],"active":true});
const WINGBACK_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA81w","filename":"Burgundy_Wingback_Review.jpg","size":839080});
const WINGBACK_LISTING=Object.freeze({"id":"burgundy-wingback-chair","name":"Burgundy Rolling Wingback Chair","era":"Traditional","category":"Furniture","room":"Office","material":"Burgundy leather and wood","price":2.99,"image":"/preview/burgundy-wingback-chair.jpg","desc":"A detailed burgundy tufted rolling wingback chair for scenic design, visualization and drafting. The 41.1 MB ZIP includes native SketchUp (.skp), Blender (.blend), GLB, FBX, two COLLADA (.dae) models, OBJ and MTL; a DXF with front, rear, side and top views; transparent PNG views, seven material textures, Ruby helpers, JSON data and a TXT guide. Approximate original model dimensions: 29.2 × 29.0 × 46.4 inches.","kind":"collection","members":[],"active":true});
const CLUB_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9Xw","filename":"Cognac_Club_Chair_Reference.jpg","size":810278});
const SOFA_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jQ","filename":"Cognac_Sofa_Reference.jpg","size":683231});
const SOFA_VIEWS_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9ig","filename":"Cognac_Sofa_Views.jpg","size":524772});
const SOFA_CAD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9iA","filename":"Cognac_Sofa_CAD.jpg","size":373312});
const SOFA_LISTING=Object.freeze({"id":"cognac-leather-rolled-arm-sofa","name":"Cognac Leather Rolled-Arm Sofa","era":"Traditional","category":"Furniture","room":"Living Room","material":"Cognac leather, antique brass and dark walnut","price":2.99,"image":"/preview/cognac-sofa-reference.jpg","desc":"A seven-foot cognac leather couch with three cushions, a curved back, pleated rolled arms, brass nailheads and dark walnut feet. The matching Cognac Leather Rolled-Arm Club Chair is sold separately. Includes SketchUp, Blender, FBX, textured OBJ, four-view DXF, five transparent PNGs, STL and 3MF. Overall size 84″ W × 37″ D × 38″ H.","kind":"collection","members":[],"active":true});
const SECTIONAL_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9ow","filename":"Stone_Gray_Cloud_Sectional_Reference.jpg","size":787771});
const SECTIONAL_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9og","filename":"Stone_Gray_Cloud_Sectional_Views.jpg","size":758990});
const SECTIONAL_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9pA","filename":"Stone_Gray_Cloud_Sectional_CAD.jpg","size":359601});
const SECTIONAL_LISTING=Object.freeze({"id":"stone-gray-cloud-sectional-with-ottoman","name":"Stone Gray Modular Sectional with Ottoman","era":"Contemporary","category":"Furniture","room":"Living Room","material":"Stone gray chenille and black wood","price":2.99,"image":"/preview/stone-gray-cloud-sectional-reference.jpg","desc":"A six-seat modular sofa in stone gray chenille with a left return, pillow arms and a movable ottoman. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, nine transparent PNGs, STL and 3MF. Model size 132″ W × 103.2″ D × 42″ H.","kind":"collection","members":[],"active":true});
const TUFTED_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jg","filename":"Cognac_Tufted_Sofa_Reference.jpg","size":551325});
const TUFTED_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9jw","filename":"Cognac_Tufted_Sofa_Views.jpg","size":609174});
const TUFTED_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9kA","filename":"Cognac_Tufted_Sofa_CAD.jpg","size":287029});
const TUFTED_LISTING=Object.freeze({"id":"cognac-tufted-mid-century-sofa","name":"Cognac Tufted Mid-Century Sofa","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Cognac leather and walnut","price":2.99,"image":"/preview/cognac-tufted-sofa-reference.jpg","desc":"Two broad seat cushions, a four-button tufted back and a pair of cylindrical bolsters give this cognac leather sofa its low, tailored profile. Tapered walnut legs support the frame. Includes SketchUp, Blender, FBX, textured OBJ, four-view DXF, five transparent PNGs, STL and 3MF. Overall size 86.5″ W × 37.5″ D × 34.5″ H.","kind":"collection","members":[],"active":true});
const EXECUTIVE_REFERENCE=Object.freeze({"filename":"Black_Quilted_Executive_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9pw","size":724347});
const EXECUTIVE_VIEWS=Object.freeze({"filename":"Black_Quilted_Executive_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9qQ","size":386966});
const EXECUTIVE_CAD=Object.freeze({"filename":"Black_Quilted_Executive_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9pQ","size":376191});
const EXECUTIVE_LISTING=Object.freeze({"id":"black-quilted-executive-chair","name":"Black Quilted Executive Chair","era":"Contemporary","category":"Furniture","room":"Office","material":"Black faux leather and metal","price":2.99,"image":"/preview/black-quilted-executive-chair-reference.jpg","desc":"A diamond-quilted back, contrast stitching and padded flip-up arms distinguish this black faux leather office chair. The model shows both arms down and the seat at its lowest setting. Digital download only. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, five transparent PNGs, STL and 3MF. Overall size 29″ W × 29″ D × 45″ H.","kind":"collection","members":[],"active":true});
const CARAMEL_REFERENCE=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9qg","size":749546,"filename":"Caramel_Tufted_Mid_Century_Armchair_Reference.jpg"});
const CARAMEL_VIEWS=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9rA","size":461637,"filename":"Caramel_Tufted_Mid_Century_Armchair_Views.jpg"});
const CARAMEL_CAD=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9qw","size":298837,"filename":"Caramel_Tufted_Mid_Century_Armchair_CAD.jpg"});
const CARAMEL_LISTING=Object.freeze({"id":"caramel-tufted-mid-century-armchair","name":"Caramel Tufted Mid-Century Armchair","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Caramel faux leather and walnut-stained wood","price":2.99,"image":"/preview/caramel-tufted-mid-century-armchair-reference.jpg","desc":"Caramel faux leather wraps the tufted seat and gently reclined back. The walnut-stained frame has tapered legs, slim armrests and a curved rail under the seat. Digital download only. Includes SketchUp, Blender, FBX, textured OBJ, a four-view DXF, five transparent PNGs, STL and 3MF. Overall size 24″ W × 27″ D × 29.1″ H.","kind":"collection","members":[],"active":true});
const SPOOL_SET=Object.freeze({"id":"spool-201-202-outdoor-set","name":"Woven Outdoor Lounge Set","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Powder-coated steel and padded webbing","price":4.99,"image":"/preview/spool-201-202-outdoor-set.jpg","desc":"Pair the woven lounge chair with the woven two-seat sofa. Includes both complete digital downloads.","kind":"bundle","members":["spool-201-outdoor-lounge-chair","spool-202-outdoor-sofa"],"active":true});
const SPOOL202=Object.freeze({"id":"spool-202-outdoor-sofa","name":"Woven Two-Seat Outdoor Sofa","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Powder-coated steel, padded webbing and ivory upholstery","price":2.99,"image":"/preview/spool-202-outdoor-sofa-reference.jpg","desc":"Charcoal padded straps weave around the curved steel frame of this two-seat outdoor sofa. An ivory bench cushion and three loose pillows complete the model. Digital download only. 71.7″ W × 38.2″ D × 34.5″ H with pillows · 31.1″ frame · 15″ seat height · SKP, BLEND, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const FLOWS=Object.freeze({"id":"flows-3-seater-outdoor-sofa","name":"Teak Three-Seat Outdoor Sofa","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Dark teak, aluminum and woven upholstery","price":2.99,"image":"/preview/flows-3-seater-outdoor-sofa-reference.jpg","desc":"Two wide seat cushions rest on a dark teak and aluminum frame. Eight loose pillows in sea glass and deep green contrast with the oatmeal weave. Digital download only. 101.8″ W × 36.6″ D × 28.7″ H · 15.2″ seat height · SKP, BLEND, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const HALF_MOON=Object.freeze({"id":"geometric-half-moon-bookcase-set","name":"Geometric Half-Moon Bookcase Set","era":"Contemporary","category":"Furniture","room":"Storage","material":"Rustic brown wood and black steel","price":2.99,"image":"/preview/geometric-half-moon-bookcase-set-reference.jpg","desc":"Two mirrored bookcases form a circle around the center shelves. Place them together or separate them to frame a doorway or fireplace. Each unit has nine wood-grain shelves in a black metal frame. Digital download only. 78.4″ W × 11.8″ D × 70.9″ H together · 39.2″ W per unit · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const SUNMORY=Object.freeze({"id":"sunmory-tree-bookcase","name":"Tree Bookcase","era":"Contemporary","category":"Furniture","room":"Storage","material":"Rustic brown engineered wood","price":2.99,"image":"/preview/tree-bookcase-reference.jpg","desc":"Six angled shelves alternate left and right like branches along a central spine. An adjustable shelf divides the open base into two cubbies. The narrow bookcase has a rustic brown wood-grain finish. Digital download only. 14.57″ W × 7.87″ D × 47.4″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const ANTINOMIA=Object.freeze({"id":"antinomia-dining-table","name":"Travertine & Walnut Dining Table","era":"Contemporary","category":"Furniture","room":"Dining","material":"Travertine and dark walnut","price":2.99,"image":"/preview/antinomia-dining-table-reference.jpg","desc":"A round travertine top slots into a dark walnut block above two curved supports. Includes three table sizes. Digital download only. Ø 160, 180 and 210 cm · 75 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const LYNCOHOME=Object.freeze({"id":"lyncohome-walnut-lift-top-coffee-table","name":"Walnut Lift-Top Coffee Table","era":"Mid-Century Modern","category":"Furniture","room":"Living Room","material":"Walnut finish and black metal","price":2.99,"image":"/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg","desc":"Use the closed table in a seating plan or show the raised work surface, twin lift arms and three storage compartments. Both positions come in one digital download. 43.3″ W × 18.9″ D × 17″ H closed · 25.7″ D × 22.5″ H open · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CORVUS=Object.freeze({"id":"corvus-oval-dining-table","name":"Oval Porcelain Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Gray porcelain and dark iroko wood","price":2.99,"image":"/preview/corvus-oval-dining-table-reference.jpg","desc":"A slim oval porcelain top rests on four angled iroko legs joined by crossed rails. Both sizes are included for outdoor dining plans, renderings and drafting. Digital download only. 200 × 120 cm and 240 × 137 cm · 75 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const SPOOL201=Object.freeze({"id":"spool-201-outdoor-lounge-chair","name":"Woven Outdoor Lounge Chair","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Cream steel, taupe webbing and upholstered cushions","price":2.99,"image":"/preview/spool-201-outdoor-lounge-chair-revb-reference.jpg","desc":"Taupe bands cross around the back of this outdoor chair, leaving the cream steel loops exposed at the arms. A sand seat cushion and two overlapping pillows in sand and slate complete the model. Digital download only. 106 W × 94 D × 79 H cm · 38 cm seat height · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_CHAIR=Object.freeze({"id":"antique-bronze-patio-chair","name":"Antique Bronze Patio Chair","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":2.99,"image":"/preview/antique-bronze-patio-chair-reference.jpg","desc":"A lattice seat, arched back and scroll arms frame this cast-aluminum patio chair in antique bronze. Includes one chair. Digital download only. 20.4″ W × 19.6″ D × 32″ H · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CARVER_TEAK=Object.freeze({"id":"carver-round-teak-dining-table","name":"Round Teak Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Natural teak and powder-coated aluminum","price":2.99,"image":"/preview/carver-round-teak-dining-table-reference.jpg","desc":"Slatted teak runs in alternating directions around a central parasol opening. A dark aluminum frame supports the four sections. Digital download only. 139.5 cm diameter × 73 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const CARVER_NERO=Object.freeze({"id":"carver-round-nero-dining-table","name":"Round Ceramic Dining Table","era":"Contemporary","category":"Furniture","room":"Outdoor","material":"Nero ceramic and powder-coated aluminum","price":2.99,"image":"/preview/carver-round-nero-dining-table-reference.jpg","desc":"Four marble-veined ceramic panels meet at the center. A solid charcoal edge follows the curve of the tabletop. Digital download only. 139.5 cm diameter × 73 cm high · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_TABLE=Object.freeze({"id":"antique-bronze-patio-table","name":"Antique Bronze Patio Table","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":2.99,"image":"/preview/antique-bronze-patio-table-reference.jpg","desc":"An openwork tabletop sits on four curved legs joined by a decorative stretcher. The center opening accommodates a patio umbrella. Includes one table. Digital download only. 48.23″ diameter × 28.35″ H · 2.17″ center opening · SketchUp, Blender, FBX, OBJ, GLB, DXF, PNG, STL and 3MF.","kind":"collection","members":[],"active":true});
const PATIO_LISTING=Object.freeze({"id":"antique-bronze-patio-dining-set","name":"Antique Bronze Patio Dining Set","era":"Traditional","category":"Furniture","room":"Outdoor","material":"Cast aluminum in antique bronze","price":4.99,"image":"/preview/antique-bronze-patio-dining-set-reference.jpg","desc":"A round cast-aluminum table and four matching armchairs in antique bronze. Place the full set or move each piece independently. Digital download only. Includes SketchUp, Blender, FBX, OBJ, GLB, DXF, transparent PNGs, STL and 3MF.","kind":"collection","members":[],"active":true});
const SOFA_ART=Object.freeze({"/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg":{"filename":"Lyncohome_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-w","size":376562},"/preview/lyncohome-walnut-lift-top-coffee-table-closed-views.jpg":{"filename":"Lyncohome_Closed_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-A","size":318063},"/preview/lyncohome-walnut-lift-top-coffee-table-open-views.jpg":{"filename":"Lyncohome_Open_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-g","size":373891},"/preview/lyncohome-walnut-lift-top-coffee-table-closed-cad.jpg":{"filename":"Lyncohome_Closed_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA99w","size":210291},"/preview/lyncohome-walnut-lift-top-coffee-table-open-cad.jpg":{"filename":"Lyncohome_Open_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9-Q","size":243563},"/preview/geometric-half-moon-bookcase-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-WQ","filename":"Half_Moon_Reference.jpg","size":386314},"/preview/geometric-half-moon-bookcase-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-Uw","filename":"Half_Moon_Views.jpg","size":303763},"/preview/geometric-half-moon-bookcase-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA-VA","filename":"Half_Moon_CAD.jpg","size":302497},"/preview/tree-bookcase-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98Q","filename":"Tree_Bookcase_Reference.jpg","size":316243},"/preview/tree-bookcase-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98w","filename":"Tree_Bookcase_Views.jpg","size":319411},"/preview/tree-bookcase-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98g","filename":"Tree_Bookcase_CAD.jpg","size":245990},"/preview/spool-201-202-outdoor-set.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA98A","size":381368,"filename":"Spool_201_202_Set.jpg"},"/preview/spool-201-outdoor-lounge-chair-revb-reference.jpg":{"filename":"Spool_201_RevB_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA96A","size":346118},"/preview/spool-201-outdoor-lounge-chair-revb-views.jpg":{"filename":"Spool_201_RevB_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95w","size":354103},"/preview/spool-201-outdoor-lounge-chair-revb-cad.jpg":{"filename":"Spool_201_RevB_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA96Q","size":350310},"/preview/spool-202-outdoor-sofa-reference.jpg":{"filename":"Spool_202_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95Q","size":379442},"/preview/spool-202-outdoor-sofa-views.jpg":{"filename":"Spool_202_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA95A","size":306431},"/preview/spool-202-outdoor-sofa-cad.jpg":{"filename":"Spool_202_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94w","size":363932},"/preview/antinomia-dining-table-reference.jpg":{"filename":"Antinomia_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94Q","size":414015},"/preview/antinomia-dining-table-views.jpg":{"filename":"Antinomia_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA93w","size":322241},"/preview/antinomia-dining-table-cad.jpg":{"filename":"Antinomia_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA94A","size":222109},"/preview/carver-round-nero-dining-table-reference.jpg":{"filename":"Carver_Round_Nero_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9zg","size":284806},"/preview/carver-round-nero-dining-table-views.jpg":{"filename":"Carver_Round_Nero_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xw","size":260236},"/preview/carver-round-nero-dining-table-cad.jpg":{"filename":"Carver_Round_Nero_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9zQ","size":246380},"/preview/carver-round-teak-dining-table-reference.jpg":{"filename":"Carver_Round_Teak_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9ww","size":319921},"/preview/carver-round-teak-dining-table-views.jpg":{"filename":"Carver_Round_Teak_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xQ","size":312079},"/preview/carver-round-teak-dining-table-cad.jpg":{"filename":"Carver_Round_Teak_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9xA","size":279618},"/preview/corvus-oval-dining-table-reference.jpg":{"filename":"Corvus_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yQ","size":319106},"/preview/corvus-oval-dining-table-views.jpg":{"filename":"Corvus_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yw","size":295072},"/preview/corvus-oval-dining-table-cad.jpg":{"filename":"Corvus_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9yA","size":271036},"/preview/flows-3-seater-outdoor-sofa-reference.jpg":{"filename":"Flows_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wQ","size":367335},"/preview/flows-3-seater-outdoor-sofa-views.jpg":{"filename":"Flows_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wg","size":302343},"/preview/flows-3-seater-outdoor-sofa-cad.jpg":{"filename":"Flows_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9wA","size":246411},"/preview/antique-bronze-patio-table-reference.jpg":{"filename":"Antique_Bronze_Patio_Table_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9uA","size":785346},"/preview/antique-bronze-patio-table-views.jpg":{"filename":"Antique_Bronze_Patio_Table_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9uQ","size":711507},"/preview/antique-bronze-patio-table-cad.jpg":{"filename":"Antique_Bronze_Patio_Table_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9ug","size":617175},"/preview/antique-bronze-patio-chair-reference.jpg":{"filename":"Antique_Bronze_Patio_Chair_Reference.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tA","size":545642},"/preview/antique-bronze-patio-chair-views.jpg":{"filename":"Antique_Bronze_Patio_Chair_Views.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tQ","size":579358},"/preview/antique-bronze-patio-chair-cad.jpg":{"filename":"Antique_Bronze_Patio_Chair_CAD.jpg","file":"id:PVbe0j3d8MEAAAAAAAA9tg","size":627245},"/preview/antique-bronze-patio-dining-set-reference.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9sQ","size":926138,"filename":"Antique_Bronze_Patio_Dining_Set_Reference.jpg"},"/preview/antique-bronze-patio-dining-set-views.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9sA","size":823619,"filename":"Antique_Bronze_Patio_Dining_Set_Views.jpg"},"/preview/antique-bronze-patio-dining-set-cad.jpg":{"file":"id:PVbe0j3d8MEAAAAAAAA9rg","size":731341,"filename":"Antique_Bronze_Patio_Dining_Set_CAD.jpg"},[CARAMEL_LISTING.image]:CARAMEL_REFERENCE,'/preview/caramel-tufted-mid-century-armchair-views.jpg':CARAMEL_VIEWS,'/preview/caramel-tufted-mid-century-armchair-cad.jpg':CARAMEL_CAD,[EXECUTIVE_LISTING.image]:EXECUTIVE_REFERENCE,'/preview/black-quilted-executive-chair-views.jpg':EXECUTIVE_VIEWS,'/preview/black-quilted-executive-chair-cad.jpg':EXECUTIVE_CAD,[SECTIONAL_LISTING.image]:SECTIONAL_REFERENCE,'/preview/stone-gray-cloud-sectional-views.jpg':SECTIONAL_VIEWS,'/preview/stone-gray-cloud-sectional-cad.jpg':SECTIONAL_CAD,[TUFTED_LISTING.image]:TUFTED_REFERENCE,'/preview/cognac-tufted-sofa-views.jpg':TUFTED_VIEWS,'/preview/cognac-tufted-sofa-cad.jpg':TUFTED_CAD,[SOFA_LISTING.image]:SOFA_PREVIEW,'/preview/cognac-sofa.jpg':SOFA_PREVIEW,'/preview/cognac-sofa-views.jpg':SOFA_VIEWS_PREVIEW,'/preview/cognac-sofa-cad.jpg':SOFA_CAD_PREVIEW});
const CLUB_LISTING=Object.freeze({"id":"cognac-leather-rolled-arm-club-chair","name":"Cognac Leather Rolled-Arm Club Chair","era":"Traditional","category":"Furniture","room":"Living Room","material":"Cognac leather, antique brass and dark walnut","price":2.99,"image":"/preview/cognac-club-chair.jpg","desc":"A deep leather club chair with pleated rolled arms, brass nailhead trim and turned walnut feet. The 104.6 MB ZIP includes SketchUp (.skp), Blender (.blend), FBX, OBJ with MTL and textures, a four-view DXF in inches, five transparent 2400 × 2400 PNGs and full-size STL and 3MF files in millimeters. Overall size 40″ W × 37″ D × 38″ H.","kind":"collection","members":[],"active":true});
const CANE_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9PQ","filename":"Victorian_Cane_Back_Armchair_Reference.jpg","size":1076884});
const CANE_LISTING=Object.freeze({"id":"victorian-cane-back-armchair","name":"Victorian Cane-Back Armchair","era":"Victorian","category":"Furniture","room":"Living Room","material":"Carved walnut, cane and linen","price":2.99,"image":"/preview/victorian-cane-back-armchair-v2.jpg","desc":"Carved legs, a scalloped crest and an open cane back. Plan the footprint in CAD, place the chair in a rendering or use a transparent PNG in a concept collage. The 68.9 MB ZIP includes SketchUp, Blender, FBX for Cinema 4D, OBJ with materials and textures, four DXF views, five PNG views and full-size STL and 3MF files. Approx. 26.3″ wide × 27.4″ deep × 41″ high. Check the fine weave before printing at miniature scale.","kind":"collection","members":[],"active":true});
const BENTWOOD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hw","filename":"Dark_Mahogany_Bentwood_Chair_Storefront.jpg","size":444690});
const BENTWOOD_REAR_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hg","filename":"Dark_Mahogany_Bentwood_Chair_Rear_Preview.jpg","size":393081});
const BENTWOOD_CAD_PREVIEW=Object.freeze({"file":"id:PVbe0j3d8MEAAAAAAAA9hA","filename":"Dark_Mahogany_Bentwood_Chair_CAD_Preview.png","size":269492});
const BENTWOOD_LISTING=Object.freeze({"id":"dark-mahogany-bentwood-chair","name":"Dark Mahogany Bentwood Chair","era":"Traditional","category":"Furniture","room":"Dining","material":"Dark mahogany-stained wood","price":2.99,"image":"/preview/dark-mahogany-bentwood-chair-v2.jpg","desc":"A classic bentwood chair with a double-loop backrest, recessed round wooden seat, rich woodgrain and a continuous curved under-seat support. The 31.7 MB ZIP includes SketchUp, Blender, FBX, OBJ with MTL and texture, a four-view scaled DXF, five transparent PNGs, STL and 3MF models, and setup notes. Overall size 16.5″ W × 20″ D × 35″ H.","kind":"collection","members":[],"active":true});
const BENTWOOD_LEGACY_URL='/preview/dark-mahogany-bentwood-chair.jpg',BENTWOOD_REAR_URL='/preview/dark-mahogany-bentwood-chair-rear.jpg',BENTWOOD_CAD_URL='/preview/dark-mahogany-bentwood-chair-cad.png';
const PRODUCTS=Object.freeze({
  "spool-201-202-outdoor-set":{"id":"spool-201-202-outdoor-set","name":"Woven Outdoor Lounge Set","price":"price_1UqIRrCHLflCsYNHkd70hNki","amount":499,"currency":"usd","files":[{"filename":"Woven_Outdoor_Lounge_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-UQ","size":40634736},{"filename":"Woven_Two_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RQ","size":37343126}]},
  "carver-round-nero-dining-table":{"id":"carver-round-nero-dining-table","name":"Round Ceramic Dining Table","price":"price_1UqGSSCHLflCsYNH3sm0i277","amount":299,"currency":"usd","files":[{"filename":"Round_Ceramic_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-QA","size":29929001}]},
  "carver-round-teak-dining-table":{"id":"carver-round-teak-dining-table","name":"Round Teak Dining Table","price":"price_1UqGSPCHLflCsYNHubmILON0","amount":299,"currency":"usd","files":[{"filename":"Round_Teak_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Pw","size":32674538}]},
  "geometric-half-moon-bookcase-set":{"id":"geometric-half-moon-bookcase-set","name":"Geometric Half-Moon Bookcase Set","price":"price_1UqhsfCHLflCsYNHhaAxxUPv","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-aA","filename":"Geometric_Half_Moon_Bookcase_Set_DDS.zip","size":37866564}]},
  "sunmory-tree-bookcase":{"id":"sunmory-tree-bookcase","name":"Tree Bookcase","price":"price_1UqIPmCHLflCsYNHU9YmLSCi","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Pg","filename":"Tree_Bookcase_DDS.zip","size":17895278}]},
  "antinomia-dining-table":{"id":"antinomia-dining-table","name":"Travertine & Walnut Dining Table","price":"price_1UqGiHCHLflCsYNHoKoYfPdv","amount":299,"currency":"usd","files":[{"filename":"Travertine_and_Walnut_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Qg","size":95238341}]},
  "lyncohome-walnut-lift-top-coffee-table":{"id":"lyncohome-walnut-lift-top-coffee-table","name":"Walnut Lift-Top Coffee Table","price":"price_1UqJ7SCHLflCsYNHsCsp97BN","amount":299,"currency":"usd","files":[{"filename":"Walnut_Lift_Top_Coffee_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-QQ","size":85961437}]},
  "corvus-oval-dining-table":{"id":"corvus-oval-dining-table","name":"Oval Porcelain Dining Table","price":"price_1UqGQdCHLflCsYNH5d81kIcC","amount":299,"currency":"usd","files":[{"filename":"Oval_Porcelain_Dining_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Qw","size":85995345}]},
  "antique-bronze-patio-table":{"id":"antique-bronze-patio-table","name":"Antique Bronze Patio Table","price":"price_1Uq6ZUCHLflCsYNHvykteDeL","amount":299,"currency":"usd","files":[{"filename":"Antique_Bronze_Patio_Table_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RA","size":32091891}]},
  "spool-202-outdoor-sofa":{"id":"spool-202-outdoor-sofa","name":"Woven Two-Seat Outdoor Sofa","price":"price_1UqGkQCHLflCsYNHvWzNZs8I","amount":299,"currency":"usd","files":[{"filename":"Woven_Two_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-RQ","size":37343126}]},
  "flows-3-seater-outdoor-sofa":{"id":"flows-3-seater-outdoor-sofa","name":"Teak Three-Seat Outdoor Sofa","price":"price_1UqGQJCHLflCsYNHO3l95pYB","amount":299,"currency":"usd","files":[{"filename":"Teak_Three_Seat_Outdoor_Sofa_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Rg","size":36456294}]},
  "spool-201-outdoor-lounge-chair":{"id":"spool-201-outdoor-lounge-chair","name":"Woven Outdoor Lounge Chair","price":"price_1UqGHUCHLflCsYNHgSL3ogd5","amount":299,"currency":"usd","files":[{"filename":"Woven_Outdoor_Lounge_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-UQ","size":40634736}]},
  "antique-bronze-patio-chair":{"id":"antique-bronze-patio-chair","name":"Antique Bronze Patio Chair","price":"price_1Uq6ZRCHLflCsYNHsxpHo47T","amount":299,"currency":"usd","files":[{"filename":"Antique_Bronze_Patio_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Tw","size":19000427}]},
  "antique-bronze-patio-dining-set": {"id":"antique-bronze-patio-dining-set","name":"Antique Bronze Patio Dining Set","price":"price_1Uq5lRCHLflCsYNHMnMUlKB8","amount":499,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-TQ","size":79922114,"filename":"Antique_Bronze_Patio_Dining_Set_DDS.zip"}]},
  "caramel-tufted-mid-century-armchair": {"id":"caramel-tufted-mid-century-armchair","name":"Caramel Tufted Mid-Century Armchair","price":"price_1Uq4gJCHLflCsYNHdCrJ8jen","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Ww","size":39331691,"filename":"Caramel_Tufted_Mid_Century_Armchair_DDS.zip"}]},
  "black-quilted-executive-chair": {"id":"black-quilted-executive-chair","name":"Black Quilted Executive Chair","price":"price_1Uq40mCHLflCsYNHlIYpPBik","amount":299,"currency":"usd","files":[{"filename":"Black_Quilted_Executive_Chair_DDS.zip","file":"id:PVbe0j3d8MEAAAAAAAA-Wg","size":36657439}]},
  "stone-gray-cloud-sectional-with-ottoman": {"id":"stone-gray-cloud-sectional-with-ottoman","name":"Stone Gray Modular Sectional with Ottoman","price":"price_1Uq3w7CHLflCsYNHpFueHU7N","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-XA","filename":"Stone_Gray_Modular_Sectional_with_Ottoman_DDS.zip","size":55336709}]},
  "cognac-tufted-mid-century-sofa": {"id":"cognac-tufted-mid-century-sofa","name":"Cognac Tufted Mid-Century Sofa","price":"price_1Uq2UnCHLflCsYNHotSQP74L","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-YQ","filename":"Cognac_Tufted_Mid_Century_Sofa_DDS.zip","size":35507034}]},
  "cognac-leather-rolled-arm-sofa": {"id":"cognac-leather-rolled-arm-sofa","name":"Cognac Leather Rolled-Arm Sofa","price":"price_1Upz06CHLflCsYNHIEekzqHr","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Yg","filename":"Cognac_Leather_Rolled_Arm_Sofa_DDS.zip","size":83852005}]},
  "dark-mahogany-bentwood-chair": {"id":"dark-mahogany-bentwood-chair","name":"Dark Mahogany Bentwood Chair","price":"price_1UpkruCHLflCsYNHC6IokkBf","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-YA","filename":"Dark_Mahogany_Bentwood_Chair_DDS.zip","size":31702281}]},
  "cognac-leather-rolled-arm-club-chair": {"id":"cognac-leather-rolled-arm-club-chair","name":"Cognac Leather Rolled-Arm Club Chair","price":"price_1UpFz6CHLflCsYNHFFGyncd3","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Zg","filename":"Cognac_Leather_Rolled_Arm_Club_Chair_DDS.zip","size":104648963}]},
  "victorian-cane-back-armchair": {"id":"victorian-cane-back-armchair","name":"Victorian Cane-Back Armchair","price":"price_1Up2JbCHLflCsYNH6d8Fkh0v","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-Zw","filename":"Victorian_Cane_Back_Armchair_DDS.zip","size":68910707}]},
  "burgundy-wingback-chair": {"id":"burgundy-wingback-chair","name":"Burgundy Rolling Wingback Chair","price":"price_1Uou2TCHLflCsYNHTglPXzXx","amount":299,"currency":"usd","files":[{"file":"id:PVbe0j3d8MEAAAAAAAA-SQ","filename":"Burgundy_Rolling_Wingback_Chair_DDS.zip","size":41130032}]},
  "amish-shaker-chair": {
  "id": "amish-shaker-chair",
  "name": "Amish Shaker Chair",
  "price": "price_1Up2E9CHLflCsYNHxM6HZqEx",
  "amount": 299,
  "currency": "usd",
  "files": [
    {
      "file": "id:PVbe0j3d8MEAAAAAAAA-SA",
      "filename": "Amish_Shaker_Chair_DDS.zip",
      "size": 18828462
    }
  ]
},
  "floral-archive": {
    "id": "floral-archive",
    "name": "The Floral Archive — 24 Decorative Wallpaper Designs",
    "price": "price_1UnNLBCHLflCsYNHUGmskKa3",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Vg",
        "filename": "Floral_Archive_01-02_DDS.zip",
        "size": 83723066
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-WA",
        "filename": "Floral_Archive_03-04_DDS.zip",
        "size": 83659934
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Vw",
        "filename": "Floral_Archive_05-06_DDS.zip",
        "size": 89012685
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-XQ",
        "filename": "Floral_Archive_07-08_DDS.zip",
        "size": 90845995
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Xw",
        "filename": "Floral_Archive_09-10_DDS.zip",
        "size": 88879254
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Xg",
        "filename": "Floral_Archive_11-12_DDS.zip",
        "size": 86675457
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-ZQ",
        "filename": "Floral_Archive_13-14_DDS.zip",
        "size": 86864073
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-ZA",
        "filename": "Floral_Archive_15-16_DDS.zip",
        "size": 85363474
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Yw",
        "filename": "Floral_Archive_17-18_DDS.zip",
        "size": 91472758
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-TA",
        "filename": "Floral_Archive_19-20_DDS.zip",
        "size": 88237285
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Ug",
        "filename": "Floral_Archive_21-22_DDS.zip",
        "size": 89337649
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-UA",
        "filename": "Floral_Archive_23-24_DDS.zip",
        "size": 89836864
      }
    ]
  },
  "deco-wallpaper": {
    "id": "deco-wallpaper",
    "name": "Art Deco Wallpaper",
    "price": "price_1UnDUYCHLflCsYNHTCEGq6YU",
    "amount": 1800,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      }
    ]
  },
  "london": {
    "id": "london",
    "name": "Historic London Storefronts",
    "price": "price_1UnNLDCHLflCsYNHPDkJnktj",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sw",
        "filename": "Historic_London_Storefronts_DDS.zip",
        "size": 55651420
      }
    ]
  },
  "gold": {
    "id": "gold",
    "name": "Gold Acanthus Ornaments",
    "price": "price_1UnNLECHLflCsYNHyo7r3FKv",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sg",
        "filename": "Gold_Acanthus_Ornaments_DDS.zip",
        "size": 6889858
      }
    ]
  },
  "floral": {
    "id": "floral",
    "name": "Botanical Wallpaper",
    "price": "price_1UnEPICHLflCsYNHnAOwzLmJ",
    "amount": 2200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      }
    ]
  },
  "railings": {
    "id": "railings",
    "name": "Art Deco Railings",
    "price": "price_1UnNLGCHLflCsYNHhEbY23Fy",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      }
    ]
  },
  "lamps": {
    "id": "lamps",
    "name": "Victorian Street Lamps",
    "price": "price_1UnEPMCHLflCsYNHktz1eBCT",
    "amount": 1600,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      }
    ]
  },
  "georgian": {
    "id": "georgian",
    "name": "Georgian Patterns",
    "price": "price_1UnEPNCHLflCsYNHwW2X0pIR",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      }
    ]
  },
  "victorian": {
    "id": "victorian",
    "name": "Victorian Ornament Patterns",
    "price": "price_1UnNLICHLflCsYNHkFbgEc0b",
    "amount": 900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "deco": {
    "id": "deco",
    "name": "Art Deco Surface Patterns",
    "price": "price_1UnEPQCHLflCsYNHUM70ZKlL",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "ornament": {
    "id": "ornament",
    "name": "Architectural Ornament",
    "price": "price_1UnEPSCHLflCsYNHrvHKPvMV",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7lQ",
        "filename": "Stagefold_Architectural_Ornament.zip",
        "size": 3721777
      }
    ]
  },
  "textures": {
    "id": "textures",
    "name": "Scenic Textures",
    "price": "price_1UnEPTCHLflCsYNHaXMb6jvb",
    "amount": 1400,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7mg",
        "filename": "Stagefold_Scenic_Textures.zip",
        "size": 33588891
      }
    ]
  },
  "marble": {
    "id": "marble",
    "name": "Deep Teal Marble",
    "price": "price_1UnEPVCHLflCsYNH69zBEIMH",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xQ",
        "filename": "Moody Deep Teal Marbled Texture.png",
        "size": 2185189
      }
    ]
  },
  "frame": {
    "id": "frame",
    "name": "Antique Gold Double-Ring Frame",
    "price": "price_1UnEPWCHLflCsYNHMKM5cLcf",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      }
    ]
  },
  "crest": {
    "id": "crest",
    "name": "Antique Gold Acanthus Crest",
    "price": "price_1UnEPYCHLflCsYNHCzRRjggx",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "sample": {
    "id": "sample",
    "name": "Free Digital Design Supply Sample",
    "price": "price_1UnEPaCHLflCsYNHUJd0kDKk",
    "amount": 0,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Rw",
        "filename": "Free_Sample_DDS.zip",
        "size": 393709
      }
    ]
  },
  "deco-bundle": {
    "id": "deco-bundle",
    "name": "The Art Deco Edit",
    "price": "price_1UnEPcCHLflCsYNHpYtBJ11Q",
    "amount": 3700,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "victorian-bundle": {
    "id": "victorian-bundle",
    "name": "The Victorian Streetscape",
    "price": "price_1UnEPdCHLflCsYNH6gqRREW9",
    "amount": 3900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sw",
        "filename": "Historic_London_Storefronts_DDS.zip",
        "size": 55651420
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "metal-bundle": {
    "id": "metal-bundle",
    "name": "The Gilded Details",
    "price": "price_1UnEPfCHLflCsYNHfJgoasYZ",
    "amount": 2900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Sg",
        "filename": "Gold_Acanthus_Ornaments_DDS.zip",
        "size": 6889858
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA-Tg",
        "filename": "Art_Deco_Railings_DDS.zip",
        "size": 57891846
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "wallpaper-bundle": {
    "id": "wallpaper-bundle",
    "name": "The Wallpaper Library",
    "price": "price_1UnEPhCHLflCsYNHSdZfdu4U",
    "amount": 4900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  }
});
const LEGACY_PRICES=Object.freeze({"amish-shaker-chair":{"price":"price_1UoS7bCHLflCsYNHRfV43Dwp","amount":199},"floral-archive":{"price":"price_1UnEv3CHLflCsYNHJHYd1lBa","amount":2999},"london":{"price":"price_1UnEP6CHLflCsYNHvsGL9kAs","amount":2200},"gold":{"price":"price_1UnEPHCHLflCsYNHw2Xelwv6","amount":1500},"railings":{"price":"price_1UnEPKCHLflCsYNH9ORy5rRT","amount":1800},"victorian":{"price":"price_1UnEPPCHLflCsYNHXOdUT4Nv","amount":1000}});
const uniqueFiles=items=>[...new Map(items.flatMap(p=>p.files).map(f=>[f.file,f])).values()];
const itemsFor=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=Object.keys(PRODUCTS).length&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&Object.hasOwn(PRODUCTS,id))?ids.map(id=>PRODUCTS[id]):null;
const total=items=>items.reduce((n,p)=>n+p.amount,0);
const safeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const maxAge=7*86400;
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const cookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_prod=([a-f0-9]{64})(?:;|$)/)?.[1];
const validSession=s=>/^cs_live_[a-zA-Z0-9]+$/.test(s||'');
const origin=(process.env.PUBLIC_ORIGIN||'').replace(/\/$/,'');
// Keep previously opened carts and host-only order cookies on their original host.
const storeDomain='https://digitaldesignsupply.com';
const previousStore='https://stagefold-checkout-sandbox.onrender.com';
function sameStoreOrigin(req, publicOrigin=origin){
 const from=req.headers.origin;
 if(!from || !publicOrigin)return false;
 if(publicOrigin!==storeDomain)return from===publicOrigin;
 return (from===storeDomain||from===previousStore) && from==='https://'+req.headers.host;
}
function storefrontRedirect(req,u,publicOrigin=origin){
 if(publicOrigin===storeDomain && req.method==='GET' &&
    req.headers.host==='stagefold-checkout-sandbox.onrender.com' &&
    ['/','/chairs','/chairs/','/sofas','/sofas/','/tables','/tables/','/bookcases','/bookcases/','/feedback'].includes(u.pathname)){
  return storeDomain+u.pathname+u.search;
 }
}

const key=process.env.STRIPE_SECRET_KEY||'';
const configured=()=>/^(sk|rk)_live_/.test(key)&&/^https:\/\/[a-z0-9.-]+$/.test(origin)&&Boolean(process.env.DROPBOX_APP_KEY&&process.env.DROPBOX_APP_SECRET&&process.env.DROPBOX_REFRESH_TOKEN);
const enabled=()=>configured()&&process.env.CHECKOUT_ENABLED==='true';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function json(res,status,value){res.writeHead(status,{...headers,'Content-Type':'application/json'});res.end(JSON.stringify(value))}
const brandCss=":root{--ink:#17211e;--teal:#153b35;--paper:#f7f7f2;--gold:#d8ed79;--line:#d9dfd7;--muted:#65716a}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif}a{color:var(--teal)}.topline{background:var(--ink);color:white;text-align:center;padding:7px 12px;font-size:11px;font-weight:650}header{border-bottom:1px solid var(--line);padding:18px max(5vw,16px);display:flex;justify-content:space-between;align-items:center;gap:14px}.brand{display:block;min-width:0}.brand img{display:block;width:231px;max-width:100%;height:auto}.nav{color:var(--ink);font-size:13px;font-weight:650;white-space:nowrap;text-decoration:none;background:#e9ede5;padding:8px 12px;border-radius:6px}main{max-width:850px;margin:34px auto;padding:0 18px}.panel{border:1px solid var(--line);border-radius:14px;background:#fff;padding:clamp(22px,5vw,42px);box-shadow:0 12px 36px #101b1510}h1{font-size:clamp(30px,5vw,47px);line-height:1.08;font-weight:760;letter-spacing:-.05em;margin:8px 0 16px}h2{font-size:24px;font-weight:750;letter-spacing:-.04em;color:var(--ink)}p{margin:12px 0 20px}.eyebrow{font-size:11px;font-weight:720;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}.btn{display:inline-block;background:var(--ink);color:#fff;padding:12px 17px;text-decoration:none;border:0;border-radius:7px;font:inherit;font-weight:700;cursor:pointer}.btn:hover{background:var(--teal)}.files{list-style:none;padding:0;margin:18px 0}.files li{border-top:1px solid var(--line);padding:15px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;overflow-wrap:anywhere}.files small{display:block;color:var(--muted)}.muted{color:var(--muted);font-size:13px}.recovery{border-top:1px solid var(--line);margin-top:24px;padding-top:20px}footer{text-align:center;padding:24px;color:var(--muted);font-size:12px}a:focus-visible,button:focus-visible{outline:3px solid #739b37;outline-offset:3px}@media(max-width:450px){header{gap:10px;padding-block:14px}.nav{font-size:12px;padding:8px}.panel{padding:20px}.files li .btn{width:100%;text-align:center}}";
function page(res,status,body,title='Orders &amp; Downloads'){res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8',...(title==='Visitor feedback'?{'Referrer-Policy':'same-origin'}:{}),'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"});res.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" type="image/svg+xml" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><title>Digital Design Supply | '+title+'</title><style>'+brandCss+'</style><body><div class="topline">Digital design assets created by designers, for designers.</div><header><a class="brand" href="/" aria-label="Digital Design Supply home"><img src="/dds-logo.svg" width="588" height="112" alt="Digital Design Supply"></a><a class="nav" href="/">Back to shop</a></header><main><section class="panel">'+body+'</section></main><footer>Digital Design Supply · Secure digital delivery</footer>'+ (status===200&&title!=='Visitor feedback'?analyticsNotice+'<script src="/analytics-page.js" defer></script>':'')+'</body></html>')}
// Retry only transient upstream failures; never retry a rejected authorization or changed file.
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function upstream(label,url,options,retry=true){
 for(let attempt=0;attempt<(retry?3:1);attempt++){
  let response;
  try{response=await fetch(url,{...options,signal:AbortSignal.timeout(options.timeoutMs||15000)})}
  catch(e){console.warn('Stagefold upstream '+label+' transport failure; attempt '+(attempt+1)+'; '+(e.name==='TimeoutError'?'timeout':'network'));if(!retry||attempt===2)throw Error(label+' transport failure');await pause(350*(attempt+1));continue}
  if(retry&&(response.status===429||response.status>=500)&&attempt<2){console.warn('Stagefold upstream '+label+' HTTP '+response.status+'; retry '+(attempt+1));await response.body?.cancel().catch(()=>{});await pause(Math.min(3000,Math.max(350*(attempt+1),Number(response.headers.get('retry-after')||0)*1000||0)));continue}
  return response
 }
 throw Error(label+' transport failure')
}
async function stripe(method,route,form,idempotency){const h={Authorization:'Bearer '+key,'Stripe-Version':'2026-09-30.endive'};if(form)h['Content-Type']='application/x-www-form-urlencoded';if(idempotency)h['Idempotency-Key']=idempotency;const r=await upstream('Stripe '+(route.includes('/line_items')?'line items':route.startsWith('checkout/sessions')?'checkout session':route.startsWith('prices/')?'price':'account'),'https://api.stripe.com/v1/'+route,{method,headers:h,body:form,timeoutMs:12000},method==='GET'||Boolean(idempotency));const d=await r.json();if(!r.ok)throw Error('Stripe request failed: '+r.status);return d}
async function dropboxToken(){const r=await upstream('Dropbox token','https://api.dropboxapi.com/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DROPBOX_APP_KEY+':'+process.env.DROPBOX_APP_SECRET).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:process.env.DROPBOX_REFRESH_TOKEN}),timeoutMs:12000});const d=await r.json();if(!r.ok||!d.access_token)throw Error('Dropbox token exchange failed HTTP '+r.status);return d.access_token}
async function checkFile(f,token){token=token||await dropboxToken();const r=await upstream('Dropbox metadata','https://api.dropboxapi.com/2/files/get_metadata',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({path:f.file}),timeoutMs:12000});const d=await r.json();if(!r.ok)throw Error('Dropbox metadata failed HTTP '+r.status);if(d['.tag']!=='file'||d.id!==f.file||d.size!==f.size||d.name!==f.filename)throw Error('Delivery file mismatch');return token}
async function checkFiles(files){const token=await dropboxToken();await Promise.all(files.map(f=>checkFile(f,token)));return token}
async function preflight(items,call=stripe,storage=checkFiles){const [a,prices]=await Promise.all([call('GET','account'),Promise.all(items.map(p=>call('GET','prices/'+p.price))),storage(uniqueFiles(items))]);if(a.id!==ACCOUNT||a.charges_enabled!==true||prices.some((p,i)=>p.id!==items[i].price||p.active!==true||p.livemode!==true||p.type!=='one_time'||p.unit_amount!==items[i].amount||p.currency!=='usd'))throw Error('Stripe configuration mismatch');return true}
function sessionItems(s,browser,recovered=false,lines=null){let items=itemsFor(s?.metadata?.items?.split(','));if(items&&lines?.has_more===false&&Array.isArray(lines.data))items=items.map(p=>{const old=LEGACY_PRICES[p.id];return old&&lines.data.some(l=>l.price?.id===old.price&&l.quantity===1&&l.amount_total===old.amount)?{...p,...old}:p});return (browser||recovered)&&items&&validSession(s.id)&&s.livemode===true&&s.mode==='payment'&&s.metadata?.store==='stagefold-production-v2'&&(recovered||s.metadata?.browser===hash(browser))&&s.amount_total===total(items)&&s.currency==='usd'?items:null}
function paid(s,lines,browser,recovered=false){const items=sessionItems(s,browser,recovered,lines);if(!items||s.status!=='complete'||!Number.isInteger(s.created)||s.created>Math.floor(Date.now()/1000)+60||Date.now()/1000-s.created>maxAge)return null;
const amount=total(items),pi=s.payment_intent,c=pi?.latest_charge;
if(amount===0?s.payment_status!=='no_payment_required':!(s.payment_status==='paid'&&pi?.status==='succeeded'&&pi.amount_received===amount&&pi.currency==='usd'&&c?.paid===true&&c.refunded===false&&c.amount_refunded===0&&c.disputed===false))return null;
if(lines?.has_more!==false||lines.data?.length!==items.length||!items.every(p=>lines.data.filter(l=>l.price?.id===p.price&&l.quantity===1&&l.amount_total===p.amount).length===1))return null;return items}
// Recovery links are signed server-side and only issued for independently verified orders.
// HKDF domain-separates the signing key from Stripe authentication; key rotation invalidates old links.
const recoveryKey=()=>crypto.hkdfSync('sha256',key||'stagefold-self-test-only','stagefold-recovery-v1','order-access',32);
const signRecovery=(id,expiry)=>{const data=id+'.'+expiry;return data+'.'+crypto.createHmac('sha256',recoveryKey()).update(data).digest('hex')};
function recoveryId(token,now=Math.floor(Date.now()/1000)){
 if(typeof token!=='string'||token.length>512)return null;
 const [id,exp,mac,...extra]=token.split('.');if(extra.length||!validSession(id)||!/^\d{10}$/.test(exp||'')||!/^\w{64}$/.test(mac||'')||!/^[a-f0-9]{64}$/.test(mac)||Number(exp)<=now||Number(exp)>now+maxAge)return null;
 const expected=signRecovery(id,Number(exp)).split('.').pop();return crypto.timingSafeEqual(Buffer.from(mac,'hex'),Buffer.from(expected,'hex'))?id:null
}
const recoveryCookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_recovery=([A-Za-z0-9_.]+)(?:;|$)/)?.[1];
async function verifyOrder(id,browser,call=stripe,recovered=false){if(!validSession(id)||(!browser&&!recovered))return null;try{const [s,lines]=await Promise.all([call('GET','checkout/sessions/'+encodeURIComponent(id)+'?expand[]=payment_intent.latest_charge'),call('GET','checkout/sessions/'+encodeURIComponent(id)+'/line_items?limit=100')]);const items=paid(s,lines,browser,recovered);return items?{items,s}:null}catch(e){if(e.message==='Stripe request failed: 404')return null;throw e}}
async function verify(id,browser,call=stripe,recovered=false){return (await verifyOrder(id,browser,call,recovered))?.items||null}
function recoveryLink(s){return origin+'/recover#'+signRecovery(s.id,s.created+maxAge)}
function event(name,fields={}){if(process.argv.includes('--self-test'))return;console.log('SF_EVENT '+JSON.stringify({event:name,...fields}))}
const orderRef=id=>hash(id).slice(0,24);
function orderPage(order){const {items,s}=order,id=s.id;return '<div class="eyebrow">Order confirmed · secure delivery</div><h1>Thank you for your order.</h1><p>Your digital assets are ready to download.</p><p class="muted">Order total: $'+(total(items)/100).toFixed(2)+' USD · Access expires '+new Date((s.created+maxAge)*1000).toISOString().slice(0,10)+' UTC</p><h2>Your files</h2><ul class="files">'+uniqueFiles(items).map((f,i)=>'<li><span>'+safeHtml(customerFilename(f))+'<small>'+(f.size/1e6).toFixed(2)+' MB</small></span><a class="btn" href="/download?session_id='+encodeURIComponent(id)+'&amp;file='+i+'">Download file</a></li>').join('')+'</ul><div class="recovery"><h2>Access on another device</h2><p>Save this private link to reopen your order on any browser until it expires. Anyone with this link can access your order; do not share it publicly.</p><a href="'+safeHtml(recoveryLink(s))+'">Open or copy your private order link</a></div><p><a href="/">Continue shopping</a></p>'}
const emailConfigured=()=>Boolean(process.env.RESEND_API_KEY&&process.env.RECEIPT_FROM&&process.env.STRIPE_WEBHOOK_SECRET);
async function sendReceipt(order,call=stripe){
 if(!emailConfigured())throw Error('Receipt email not configured');
 const {s,items}=order;if(s.metadata?.sf_receipt_sent==='yes')return;
 const recipient=s.customer_details?.email;if(typeof recipient!=='string'||!recipient.includes('@'))throw Error('Receipt email unavailable');
 const link=recoveryLink(s),amount=(total(items)/100).toFixed(2),list=items.map(p=>p.name).join(', ');
 const response=await upstream('Receipt email','https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'stagefold-receipt-'+orderRef(s.id)},body:JSON.stringify({from:process.env.RECEIPT_FROM.replace(/^(?:Studio Supply|Stagefold)(?=\s*<)/i,'Digital Design Supply'),to:[recipient],subject:'Your Digital Design Supply order and downloads',text:'Thank you for your Digital Design Supply order. '+list+' — $'+amount+' USD. Your private download link (expires seven days after checkout): '+link,html:'<h1 style="color:#153b35;font-family:Arial,sans-serif">Thank you for your Digital Design Supply order.</h1><p>'+safeHtml(list)+' — $'+amount+' USD</p><p><a href="'+safeHtml(link)+'">Access your digital downloads</a></p><p>Keep this link private. It expires seven days after checkout.</p>'}),timeoutMs:12000});
 if(!response.ok)throw Error('Receipt email HTTP '+response.status);
 await call('POST','checkout/sessions/'+encodeURIComponent(s.id),new URLSearchParams({'metadata[sf_receipt_sent]':'yes'}),'sf-receipt-mark-'+orderRef(s.id));event('receipt_sent',{order:orderRef(s.id)})
}
function webhookValid(raw,header,secret,now=Math.floor(Date.now()/1000)){
 if(!secret||typeof header!=='string')return false;const parts=header.split(','),ts=parts.find(x=>x.startsWith('t='))?.slice(2);if(!/^\d+$/.test(ts||'')||Math.abs(now-Number(ts))>300)return false;
 const sig=crypto.createHmac('sha256',secret).update(ts+'.').update(raw).digest();
 return parts.filter(x=>x.startsWith('v1=')).some(x=>/^[a-f0-9]{64}$/.test(x.slice(3))&&crypto.timingSafeEqual(sig,Buffer.from(x.slice(3),'hex')))
}
async function rawBody(req,max=262144){let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>max)throw Error('Body too large');chunks.push(chunk)}return Buffer.concat(chunks)}

function checkoutForm(browser,items,returnOrigin=origin){const f=new URLSearchParams({mode:'payment','branding_settings[display_name]':'Digital Design Supply',success_url:returnOrigin+'/checkout/return?session_id={CHECKOUT_SESSION_ID}',cancel_url:returnOrigin+'/', 'metadata[store]':'stagefold-production-v2','metadata[browser]':hash(browser),'metadata[items]':items.map(p=>p.id).join(','),'allowed_payment_method_types[0]':'card','automatic_tax[enabled]':'false','adaptive_pricing[enabled]':'false'});items.forEach((p,i)=>{f.set('line_items['+i+'][price]',p.price);f.set('line_items['+i+'][quantity]','1')});return f}
async function openFile(f,token){const r=await upstream('Dropbox download','https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file})},timeoutMs:300000});if(!r.ok||!r.body)throw Error('Dropbox download failed HTTP '+r.status);const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.size!==f.size||meta.name!==f.filename){await r.body.cancel();throw Error('Wrong delivery file')}return r.body}
async function readBody(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>8192)throw Error('Too large');chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString())}
const rate=new Map();function allowed(ip){const now=Date.now();for(const [k,v] of rate)if(v.until<now)rate.delete(k);const v=rate.get(ip)||{n:0,until:now+60000};v.n++;rate.set(ip,v);return v.n<=15}
function validCart(d){return d&&itemsFor(d.ids)&&d.ids.every(id=>!['london','marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','victorian-bundle','deco','georgian','ornament','deco','georgian','ornament','victorian'].includes(id))&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(d.requestId||'')}
function productImageViewer(){
 const css=document.createElement('style');
 css.textContent=`
 .detail .sf-preview-trigger{display:block;width:100%;background:var(--teal);color:var(--paper);padding:0;position:relative;cursor:zoom-in;text-align:center}
 /* Reserve space for the enlarge label and purchase row, even on short screens. */
 .detail .sf-preview-trigger img{display:block;width:100%;object-fit:contain;max-height:min(65dvh,calc(92dvh - 189px))}
 .sf-purchase{display:flex;align-items:center;gap:16px;margin-top:12px}
 .sf-purchase .price{margin:0;font-size:24px;line-height:1.2;letter-spacing:-.04em;white-space:nowrap}
 .sf-purchase .btn{flex:1;width:auto;margin:0;min-height:46px;font-size:14px}
 @media(min-width:761px){.sf-preview-panel{position:sticky;top:0}}
 @media(max-width:760px){
  /* Let the price and button stick for the full description as the image scrolls away. */
  .detail{display:block}
  .sf-preview-panel{display:contents}
  #modalContent:has(.detail){scroll-padding-top:76px}
  .detail .sf-preview-trigger img{max-height:min(48dvh,calc(94dvh - 180px))}
  .sf-purchase{
   position:sticky;top:0;z-index:1;background:var(--white);
   gap:12px;margin:0 0 11px;padding:12px 0 10px;border-bottom:1px solid var(--line)
  }
  .sf-purchase .price{font-size:22px}
  .sf-purchase .btn{padding-inline:10px}
 }
 .sf-preview-label{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 12px;font-size:12px;letter-spacing:.04em;background:var(--teal);color:var(--paper)}
 .sf-viewer{border:1px solid var(--gold);padding:0;background:var(--ink);color:var(--paper);width:min(96vw,1500px);max-width:96vw;height:92vh;height:92dvh;max-height:92vh;max-height:92dvh;overflow:hidden;margin:auto}
 .sf-viewer[open]{display:flex;flex-direction:column}
 .sf-viewer::backdrop{background:rgba(8,15,16,.9)}
 .sf-viewer-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;background:var(--teal);border-bottom:1px solid var(--gold)}
 .sf-viewer-title{flex:1;min-width:0;font-size:14px;font-weight:bold;overflow-wrap:anywhere}
 .sf-viewer-bar button{background:var(--paper);color:var(--ink);padding:8px 13px;font-size:13px;min-height:40px}
 .sf-viewer-body{flex:1;min-height:0;overflow:auto;padding:12px;display:grid;place-items:center;overscroll-behavior:contain}
 .sf-viewer-body img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;min-width:0;min-height:0}
 .sf-viewer-body:not(.zoomed){grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
 .sf-viewer-body.zoomed{display:block}
 .sf-viewer-body.zoomed img{max-width:none;max-height:none;margin:auto}
 @media(max-width:600px){.sf-viewer{width:98vw;max-width:98vw;height:94dvh;max-height:94dvh}.sf-viewer-bar{padding:8px;gap:8px}.sf-viewer-title{flex-basis:100%}.sf-viewer-body{padding:6px}}
 `;
 document.head.append(css);
 const dialog=document.createElement('dialog');
 dialog.className='sf-viewer';
 dialog.setAttribute('aria-labelledby','sfViewerTitle');
 dialog.innerHTML='<div class="sf-viewer-bar"><span class="sf-viewer-title" id="sfViewerTitle"></span><button type="button" id="sfViewerZoom" aria-pressed="false">Zoom in +</button><button type="button" id="sfViewerClose" aria-label="Close enlarged preview">Close ×</button></div><div class="sf-viewer-body"><img alt=""></div>';
 document.body.append(dialog);
 const title=dialog.querySelector('.sf-viewer-title'),body=dialog.querySelector('.sf-viewer-body'),large=body.querySelector('img'),zoom=dialog.querySelector('#sfViewerZoom'),dismiss=dialog.querySelector('#sfViewerClose');
 let trigger=null;
 function fit(){body.classList.remove('zoomed');large.style.width='';zoom.textContent='Zoom in +';zoom.setAttribute('aria-pressed','false');body.scrollTop=body.scrollLeft=0}
 function openPreview(img,button){trigger=button;title.textContent=img.alt.replace(/ preview$/,'');large.alt=img.alt;large.src=img.currentSrc||img.src;fit();dialog.showModal();dismiss.focus()}
 dismiss.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close()}});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{fit();large.removeAttribute('src');if(trigger?.isConnected)trigger.focus();trigger=null});
 zoom.addEventListener('click',()=>{if(body.classList.contains('zoomed')){fit();return}const width=large.getBoundingClientRect().width;if(!width)return;body.classList.add('zoomed');large.style.width=Math.ceil(Math.max(width*2,large.naturalWidth))+'px';zoom.textContent='Fit to screen';zoom.setAttribute('aria-pressed','true')});
 const originalDetail=detail;
 detail=function(id){
  originalDetail(id);
  if(!get(id)?.active)return;
  const product=document.querySelector('#modalContent .detail');
  const img=product?.querySelector(':scope > img');
  if(!img)return;
  const panel=document.createElement('div');
  panel.className='sf-preview-panel';
  img.before(panel);
  const button=document.createElement('button');
  button.type='button';
  button.className='sf-preview-trigger';
  button.setAttribute('aria-label','Enlarge '+img.alt);
  button.setAttribute('aria-haspopup','dialog');
  const label=document.createElement('span');
  label.className='sf-preview-label';
  label.textContent='⤢  Click to enlarge preview';
  button.append(img,label);
  button.addEventListener('click',()=>openPreview(img,button));
  panel.append(button);

  // Move the existing controls so prices, bag state and click handling stay in sync.
  const price=product.querySelector('.price'),addButton=product.querySelector('[data-add]');
  if(price&&addButton){
   const row=document.createElement('div');
   row.className='sf-purchase';
   addButton.classList.remove('dark');
   row.append(price,addButton);
   panel.append(row);
  }
 };
}

// First-party analytics; the checkout cookie is never used as an analytics identifier.
// GeoIP is resolved locally against DB-IP Lite (CC BY 4.0). No visitor IP is sent to a lookup service.
const analyticsNet=require('node:net');
const analyticsOs=require('node:os');
const analyticsZlib=require('node:zlib');
const {Transform:AnalyticsTransform}=require('node:stream');
const {execFile:analyticsExec}=require('node:child_process');
let geoReader=null,geoLoading=false;
async function loadAnalyticsGeo(){
 if(geoReader||geoLoading)return;
 geoLoading=true;
 const dir=path.join(analyticsOs.tmpdir(),'stagefold-geo-v1');
 try{
  await fs.promises.mkdir(dir,{recursive:true,mode:0o700});
  const modulePath=path.join(dir,'node_modules','mmdb-lib');
  if(!fs.existsSync(path.join(modulePath,'package.json')))await new Promise((resolve,reject)=>analyticsExec('npm',['install','--prefix',dir,'--no-save','--ignore-scripts','--no-audit','--no-fund','--omit=dev','mmdb-lib@3.0.2'],{timeout:90000,env:{PATH:process.env.PATH||'/usr/local/bin:/usr/bin:/bin',HOME:dir,NPM_CONFIG_CACHE:path.join(dir,'cache'),NPM_CONFIG_REGISTRY:'https://registry.npmjs.org/'}},err=>err?reject(err):resolve()));
  const {Reader}=require(modulePath);
  const month=new Date().toISOString().slice(0,7),file=path.join(dir,'dbip-city-lite-'+month+'.mmdb');
  if(!fs.existsSync(file)){
   const response=await fetch('https://download.db-ip.com/free/dbip-city-lite-'+month+'.mmdb.gz',{signal:AbortSignal.timeout(180000),redirect:'error'});
   if(!response.ok||!response.body)throw Error('database unavailable');
   let bytes=0;const cap=new AnalyticsTransform({transform(chunk,enc,cb){bytes+=chunk.length;cb(bytes>250*1024*1024?Error('database exceeds limit'):null,chunk)}});
   const tmp=file+'.partial';
   try{await pipeline(Readable.fromWeb(response.body),analyticsZlib.createGunzip(),cap,fs.createWriteStream(tmp,{mode:0o600}));await fs.promises.rename(tmp,file)}catch(e){await fs.promises.rm(tmp,{force:true});throw e}
  }
  geoReader=new Reader(await fs.promises.readFile(file));
  console.log('SF_ANALYTICS GeoIP database ready: DB-IP City Lite '+month);
 }catch(e){console.warn('SF_ANALYTICS GeoIP unavailable; recording location as unknown');}
 finally{geoLoading=false}
}
function analyticsLocation(req){
 try{
  // Render ingress provides these client-IP headers; do not trust arbitrary leftmost XFF.
  const ip=String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'').trim();
  if(!geoReader||!analyticsNet.isIP(ip))return {};
  const found=geoReader.get(ip);if(!found)return {};
  const clean=v=>typeof v==='string'?v.slice(0,100).replace(/[\u0000-\u001f\u007f]/g,''):'';
  return {city:clean(found.city?.names?.en),state:clean(found.subdivisions?.[0]?.names?.en),country:clean(found.country?.iso_code)};
 }catch{return {}}
}
function analyticsCookie(req,name){return (req.headers.cookie||'').match(new RegExp('(?:^|;\\s*)'+name+'=([a-f0-9]{32})(?:;|$)'))?.[1]}
const analyticsPages=new Set(['storefront','order_confirmation','order_recovery']);
const analyticsEvents=new Set(['page_view','product_view','add_to_cart']);
const analyticsCookieValue=(name,id,age)=>name+'='+id+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age;
// Attribution accepts only predefined campaign labels and broad platform categories.
const attributionCampaigns=[...new Set([...Object.keys(PRODUCTS),'launch','shaker-chair','burgundy-wingback-chair','victorian-cane-chair','bentwood-chair','floral-archive','art-deco-railings','historic-london-storefronts','free-sample','chairs','sofas','tables','bookcases','analytics-verification'].map(s=>s.toLowerCase().replace(/_/g,'-')))];
function normalizeTraffic(d,campaigns){
 const clean=(v)=>typeof v==='string'&&v.length<=80?v.trim().toLowerCase().replace(/_/g,'-'):'';
 const sources=['instagram','pinterest','facebook','google','bing','duckduckgo','linkedin','threads','tiktok','reddit','youtube','newsletter','email','chatgpt'];
 const media=['organic','social','email','referral','paid-social','paid-search','cpc'];
 const referrals=[...sources,'internal','other-external'];
 const given=clean(d?.utm_source), utm_source=sources.includes(given)?given:null;
 const medium=clean(d?.utm_medium), utm_medium=media.includes(medium)?medium:null;
 const campaign=clean(d?.utm_campaign), utm_campaign=campaigns.includes(campaign)?campaign:null;
 const ref=clean(d?.referrer),referrer=referrals.includes(ref)?ref:null;
 const traffic_source=utm_source||(given?'other-tagged':(referrer&&referrer!=='internal'?referrer:'direct-or-unknown'));
 return {traffic_source,utm_source,utm_medium,utm_campaign,referrer};
}
function coarseReferrer(raw){
 try{
  const host=new URL(raw).hostname.toLowerCase().replace(/\.$/,'');
  const is=(domain)=>host===domain||host.endsWith('.'+domain);
  if(is('digitaldesignsupply.com')||is('stagefold-checkout-sandbox.onrender.com'))return 'internal';
  if(is('instagram.com'))return 'instagram';
  if(is('pinterest.com')||is('pin.it')||/^([a-z0-9-]+\.)?pinterest\.(?:[a-z]{2}|co\.[a-z]{2})$/.test(host))return 'pinterest';
  if(is('facebook.com')||is('fb.com'))return 'facebook';
  if(is('google.com')||/(^|\.)google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'google';
  if(is('bing.com'))return 'bing';if(is('duckduckgo.com'))return 'duckduckgo';
  if(is('linkedin.com'))return 'linkedin';if(is('threads.net')||is('threads.com'))return 'threads';
  if(is('tiktok.com'))return 'tiktok';if(is('reddit.com'))return 'reddit';
  if(is('youtube.com')||is('youtu.be'))return 'youtube';if(is('chatgpt.com'))return 'chatgpt';
  return 'other-external';
 }catch{return null}
}
function analyticsDevice(ua){
 return /ipad|tablet|android(?!.*mobile)/i.test(ua)?'tablet':/iphone|ipod|android|mobile/i.test(ua)?'mobile':/windows|macintosh|x11|linux|cros/i.test(ua)?'desktop':'unknown';
}
function analyticsScript(){
 return '('+analyticsBrowser.toString()+')('+JSON.stringify(attributionCampaigns)+','+normalizeTraffic.toString()+','+coarseReferrer.toString()+');';
}
async function receiveAnalytics(req,res){
 const finish=()=>{res.writeHead(204,headers);res.end()};
 if(!sameStoreOrigin(req)||req.headers['sec-gpc']==='1'||req.headers.dnt==='1'||req.headers['sec-fetch-site']==='cross-site'||/bot|crawler|spider|headless|preview/i.test(req.headers['user-agent']||'')||!req.headers['user-agent'])return finish();
 const synthetic=req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&/(?:^|;\s*)sf_internal=1(?:;|$)/.test(req.headers.cookie||'');
 if(internalTraffic(req)&&!synthetic)return finish();
 let d;try{d=await readBody(req)}catch{return finish()}
 if(synthetic){
  if(d?.synthetic!==true||d?.type!=='page_view'||d?.page!=='storefront')return finish();
  if(!allowed('analytics-synthetic:'+hash(String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'monitor'))))return finish();
  const attribution=normalizeTraffic(d,attributionCampaigns);
  event('synthetic_analytics_attribution',{...attribution});
  return json(res,200,{version:2,...attribution});
 }
 if(!d||!analyticsEvents.has(d.type)||!analyticsPages.has(d.page)||d.type!=='page_view'&&(typeof d.id!=='string'||!Object.hasOwn(PRODUCTS,d.id)))return finish();
 const prior=analyticsCookie(req,'sf_visitor'),visitor=prior||crypto.randomBytes(16).toString('hex'),priorVisit=prior&&analyticsCookie(req,'sf_visit'),visit=priorVisit||crypto.randomBytes(16).toString('hex');
 // Rate limit event volume without retaining the raw IP. Existing checkout limits are separate.
 const now=Date.now(),bucket=Math.floor(now/60000);
 const ip=String(req.headers['cf-connecting-ip']||req.headers['true-client-ip']||'');
 if(!allowed('analytics:'+hash('analytics:'+bucket+':'+(ip||visitor))))return finish();
 res.setHeader('Set-Cookie',[analyticsCookieValue('sf_visitor',visitor,2592000),analyticsCookieValue('sf_visit',visit,1800)]);
 const location=analyticsLocation(req);
 event('analytics_'+d.type,{visitor,visit,newVisit:!priorVisit,page:d.page,...(d.type==='page_view'?{}:{product:d.id}),...normalizeTraffic(d,attributionCampaigns),device:analyticsDevice(req.headers['user-agent']),city:location.city||null,state:location.state||null,country:location.country||null});
 return finish();
}
function analyticsBrowser(campaigns,normalize,referrerCategory){
 let queue=Promise.resolve();
 const params=new URLSearchParams(location.search);
 const traffic=normalize({utm_source:params.get('utm_source'),utm_medium:params.get('utm_medium'),utm_campaign:params.get('utm_campaign'),referrer:referrerCategory(document.referrer)},campaigns);
 // Send only the normalized categories; unknown tagged traffic is represented without its original value.
 const outbound={utm_source:traffic.utm_source||(traffic.traffic_source==='other-tagged'?'other-tagged':null),utm_medium:traffic.utm_medium,utm_campaign:traffic.utm_campaign,referrer:traffic.referrer};
 function disabled(){try{return navigator.webdriver===true||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||localStorage.getItem('sf-analytics-off')==='1'}catch{return true}}
 function send(type,id='',page='storefront'){
  if(disabled())return;
  queue=queue.catch(()=>{}).then(()=>fetch('/api/analytics',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,id,page,...outbound}),keepalive:true})).catch(()=>{});
 }
 window.sfAnalytics=send;
 const button=document.getElementById('sf-analytics-toggle');
 if(button){const label=()=>{button.textContent=disabled()?'Analytics off':'Opt out of analytics'};label();button.addEventListener('click',()=>{try{localStorage.setItem('sf-analytics-off','1')}catch{}label()})}
 if(location.pathname==='/checkout/return')send('page_view','','order_confirmation');
 else if(location.pathname==='/recover')send('page_view','','order_recovery');
 else if(/^\/products\/[a-z0-9-]+$/.test(location.pathname)){send('page_view');send('product_view',location.pathname.split('/')[2])}
 else if(['/3d-furniture','/set-design-assets','/landscape-design-assets','/cad-drafting-assets'].includes(location.pathname))send('page_view');
}
const analyticsNotice='<p style="font:12px/1.5 Arial,sans-serif;text-align:center;padding:12px 24px;color:inherit">Digital Design Supply uses first-party analytics for page views and visits with approximate city, state and country; analytics cookies expire after 30 days or 30 minutes of inactivity for visits. Broad referral source, approved campaign tags and device type may also be recorded. We do not store raw IP addresses, full referrer URLs or arbitrary query values in analytics records. <button id="sf-analytics-toggle" type="button" style="font:inherit;text-decoration:underline;background:transparent;color:inherit;border:0;cursor:pointer">Opt out of analytics</button> · IP geolocation by <a href="https://db-ip.com" rel="noreferrer">DB-IP</a>.</p>';


/* Customer-facing aliases never replace the original Dropbox filenames, IDs or byte sizes. */
function customerFilename(file){
 const name=String(file.filename);
 if(name.endsWith('_DDS.zip'))return 'Digital_Design_Supply_'+name.slice(0,-8)+'.zip';
 return /^Stagefold_/i.test(name)?name.replace(/^Stagefold_/i,'Digital_Design_Supply_'):'Digital_Design_Supply_'+name.replace(/\s+/g,'_');
}
/* The public brand panels are composed from the original catalog art with typography
   over just the old title area. The downloadable originals remain byte-for-byte intact. */
const CENTRAL_PREVIEWS=Object.freeze({"london":{"file":"id:PVbe0j3d8MEAAAAAAAA9CA","filename":"Historic_London_Storefronts_Preview.webp","size":104658},"railings":{"file":"id:PVbe0j3d8MEAAAAAAAA9Bw","filename":"Art_Deco_Railings_Preview.webp","size":129588},"sample":{"file":"id:PVbe0j3d8MEAAAAAAAA9BA","filename":"Free_Studio_Supply_Sample_Preview.webp","size":40570},"gold":{"file":"id:PVbe0j3d8MEAAAAAAAA9Bg","filename":"Gold_Acanthus_Ornaments_Preview.webp","size":105594},"marble":{"file":"id:PVbe0j3d8MEAAAAAAAA9BQ","filename":"Deep_Teal_Marble_Preview.webp","size":16336}});
// Header positions are in the full-resolution reference sheets' original coordinates.
function furniturePreview(source,ink) {
 return {source,width:2400,height:1920,overlay:'<rect x="124" y="42" width="760" height="50" fill="#f5f0ea"/><text x="140" y="78" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="1" fill="'+ink+'">DIGITAL DESIGN SUPPLY  /  FURNITURE</text>'};
}
const BRANDED_PREVIEW=Object.freeze({
 [BENTWOOD_LISTING.id]:{source:BENTWOOD_PREVIEW,width:2000,height:1600,overlay:'<rect x="104" y="32" width="640" height="42" fill="#f3eee8"/><text x="118" y="60" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing=".8" fill="#65442f">DIGITAL DESIGN SUPPLY  /  FURNITURE</text>'},
 [CLUB_LISTING.id]:furniturePreview(CLUB_PREVIEW,'#78401b'),
 [CANE_LISTING.id]:furniturePreview(CANE_PREVIEW,'#78401b'),
 [WINGBACK_LISTING.id]:furniturePreview(WINGBACK_PREVIEW,'#65182c'),
 [CHAIR_LISTING.id]:{source:CHAIR_PREVIEW,width:2200,height:1740,overlay:'<rect x="50" y="35" width="800" height="46" fill="#f4f1ea"/><text x="66" y="65" font-family="Arial,sans-serif" font-size="23" font-weight="700" letter-spacing=".8" fill="#696b65">DIGITAL DESIGN SUPPLY  /  REFERENCE MODEL 01</text>'},
 'london':{width:850,height:850,overlay:'<rect x="0" y="12" width="850" height="30" fill="#efe6d6"/><text x="425" y="35" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#263c3d">DIGITAL DESIGN SUPPLY | HISTORIC LONDON STOREFRONTS</text>'},
 'railings':{width:1000,height:790,overlay:'<rect x="18" y="13" width="410" height="27" fill="#172b2b"/><text x="30" y="33" font-family="Arial,sans-serif" font-size="16" fill="#c6b185" letter-spacing=".4">DIGITAL DESIGN SUPPLY</text>'},
 'sample':{width:1000,height:563,overlay:'<rect x="23" y="40" width="450" height="42" fill="#e9e4d8"/><text x="35" y="70" font-family="Arial,sans-serif" font-weight="700" font-size="19" letter-spacing="4" fill="#273f3b">DIGITAL DESIGN SUPPLY</text>'},
 'floral-archive':{source:FLORAL_ARCHIVE_PREVIEW,width:2000,height:2913,overlay:'<rect x="42" y="27" width="1880" height="68" fill="#f3efe6"/><text x="58" y="88" font-family="Arial,sans-serif" font-weight="700" font-size="55" fill="#1d3334">DIGITAL DESIGN SUPPLY / FLORAL WALLPAPERS</text>'}
});
// Dedicated, pre-framed collection thumbnails: no viewport/container units or clipped HTML images.
const BOOKCASE_COLLECTION_CROPS=Object.freeze({
 [HALF_MOON.id]:{source:SOFA_ART[HALF_MOON.image],width:1800,height:1500,crop:[50,290,1015,1000]},
 [SUNMORY.id]:{source:SOFA_ART[SUNMORY.image],width:1800,height:1500,crop:[130,290,545,1010]}
});
const TABLE_COLLECTION_CROPS=Object.freeze({
 [ANTINOMIA.id]:{source:SOFA_ART[ANTINOMIA.image],width:1800,height:1500,crop:[50,435,1160,730]},
 [LYNCOHOME.id]:{source:SOFA_ART[LYNCOHOME.image],width:1800,height:1500,crop:[40,405,855,623]},
 [CORVUS.id]:{source:SOFA_ART[CORVUS.image],width:1800,height:1500,crop:[40,465,1180,670]},
 [PATIO_TABLE.id]:{source:SOFA_ART[PATIO_TABLE.image],width:2400,height:1920,crop:[109,464,1380,1090]},
 [CARVER_NERO.id]:{source:SOFA_ART[CARVER_NERO.image],width:2016,height:1680,crop:[46,484,1060,912]},
 [CARVER_TEAK.id]:{source:SOFA_ART[CARVER_TEAK.image],width:2016,height:1680,crop:[46,484,1060,912]}
});
const SOFA_COLLECTION_CROPS=Object.freeze({
 [SPOOL202.id]:{source:SOFA_ART[SPOOL202.image],width:1800,height:1500,crop:[1020,490,380,172]},
 [FLOWS.id]:{source:SOFA_ART[FLOWS.image],width:1800,height:1500,crop:[1020,486,380,185]},
 [SECTIONAL_LISTING.id]:{source:SECTIONAL_REFERENCE,width:2400,height:1920,crop:[72,692,1228,614]},
 [TUFTED_LISTING.id]:{source:TUFTED_REFERENCE,width:2400,height:1920,crop:[1337,466,368,184]},
 [SOFA_LISTING.id]:{source:SOFA_PREVIEW,width:2400,height:1920,crop:[1337,466,368,184]}
});
function previewSvg(source,spec){
 if(!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(source))throw Error('Invalid public catalog art');
 if(spec.crop){
  const [x,y,w,h]=spec.crop;
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'"><image width="'+spec.width+'" height="'+spec.height+'" xlink:href="'+source+'"/></svg>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+spec.width+'" height="'+spec.height+'" viewBox="0 0 '+spec.width+' '+spec.height+'"><image width="'+spec.width+'" height="'+spec.height+'" href="'+source+'"/>'+spec.overlay+'</svg>';
}
// Public previews only: allowlisted file descriptors, never customer deliveries.
const PUBLIC_PREVIEW_LIMIT=48*1024*1024;
function publicPreviewReason(e){
 const m=String(e?.message||'');
 if(/^(Delivery file mismatch|Wrong delivery file|Catalog preview size mismatch|Catalog preview truncated)$/.test(m))return m;
 const httpStatus=/^Dropbox (?:token exchange|metadata|download) failed HTTP ([0-9]{3})$/.exec(m);
 if(httpStatus)return 'Dropbox HTTP '+httpStatus[1];
 return e?.name==='TimeoutError'||e?.name==='AbortError'?'preview timeout':e?.name==='TypeError'?'preview transport or stream failure':'preview upstream or stream failure';
}
function createPublicPreviewCache(storage,download,{now=Date.now,wait=pause,ttl=3600000,maxStale=86400000,maxBytes=PUBLIC_PREVIEW_LIMIT,log=event}={}){
 const entries=new Map(),pending=new Map(),cooldown=new Map(),queue=[];
 let total=0,active=0;
 const key=f=>[f.file,f.size,f.filename].join('|');
 function remove(k){const old=entries.get(k);if(old){total-=old.bytes.length;entries.delete(k)}}
 function schedule(fn){return new Promise((resolve,reject)=>{queue.push({fn,resolve,reject});pump()})}
 function pump(){while(active<4&&queue.length){const job=queue.shift();active++;Promise.resolve().then(job.fn).then(job.resolve,job.reject).finally(()=>{active--;pump()})}}
 async function read(f){
  if(!Number.isSafeInteger(f.size)||f.size<=0||f.size>maxBytes||!/\.(?:jpg|jpeg|png|webp)$/i.test(f.filename))throw Error('Invalid public preview descriptor');
  const token=await storage([f]),body=await download(f,token),chunks=[];
  let size=0;
  for await(const chunk of Readable.fromWeb(body)){size+=chunk.length;if(size>f.size)throw Error('Catalog preview size mismatch');chunks.push(chunk)}
  if(size!==f.size)throw Error('Catalog preview truncated');
  return Buffer.concat(chunks,size);
 }
 function refresh(f,k){
  if(pending.has(k))return pending.get(k);
  const task=schedule(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    try{
     const bytes=await read(f);
     remove(k);while(total+bytes.length>maxBytes&&entries.size)remove(entries.keys().next().value);
     const entry={bytes,stored:now(),etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'};
     entries.set(k,entry);total+=bytes.length;cooldown.delete(k);
     if(attempt||previousFailure)log('public_preview_recovered',{preview:f.filename});
     return entry;
    }catch(e){
     const reason=publicPreviewReason(e);
     const permanent=/mismatch|wrong delivery file|Dropbox HTTP (?:400|401|403|404|409)/i.test(reason)||e.message==='Invalid public preview descriptor';
     if(attempt===0&&!permanent){log('public_preview_retry',{preview:f.filename,reason});await wait(400);continue}
     cooldown.set(k,now()+3000);log('public_preview_origin_failure',{preview:f.filename,reason});throw e;
    }
   }
  });
  const previousFailure=cooldown.has(k);
  pending.set(k,task);task.then(()=>pending.delete(k),()=>pending.delete(k));return task;
 }
 async function get(f){
  const k=key(f),cached=entries.get(k),age=cached?now()-cached.stored:Infinity;
  if(cached&&age<=maxStale){
   entries.delete(k);entries.set(k,cached);
   if(age<=ttl)return {...cached,status:'HIT'};
   if(!pending.has(k)&&now()>=(cooldown.get(k)||0))refresh(f,k).catch(()=>{});
   return {...cached,status:'STALE'};
  }
  if(cached)remove(k);
  if(!pending.has(k)&&now()<(cooldown.get(k)||0))throw Error('Preview origin temporarily unavailable');
  const entry=await refresh(f,k);return {...entry,status:'MISS'};
 }
 return {get};
}
async function brandedPreview(id,cache,spec=BRANDED_PREVIEW[id]){
 const f=spec.source||CENTRAL_PREVIEWS[id],entry=await cache.get(f);
 const mime=spec.source?'jpeg':'webp';
 const svg=Buffer.from(previewSvg('data:image/'+mime+';base64,'+entry.bytes.toString('base64'),spec));
 return {...entry,bytes:svg,etag:'"'+crypto.createHash('sha256').update(svg).digest('hex')+'"'};
}
// Only public, relabeled preview sheets. Keep the existing URLs and remote fallback.
const localCards=new Map();
for(const filename of fs.readdirSync(path.join(__dirname,'cards'))){
 const route='/preview/'+filename;
 if(!/^[a-z0-9-]+[.]jpg$/.test(filename)||!Object.hasOwn(SOFA_ART,route))continue;
 const bytes=fs.readFileSync(path.join(__dirname,'cards',filename));
 localCards.set(route,{bytes,status:'HIT',etag:'"'+crypto.createHash('sha256').update(bytes).digest('hex')+'"'});
}
function sendPublicPreview(req,res,entry,mime){
 const h={...headers,'Cache-Control':entry.status==='STALE'?'public, max-age=60, stale-if-error=86400':'public, max-age=3600, stale-while-revalidate=86400, stale-if-error=86400','Content-Type':mime,'Content-Length':String(entry.bytes.length),'ETag':entry.etag,'X-Preview-Cache':entry.status};
 if(mime.startsWith('image/svg+xml'))h['Content-Security-Policy']="default-src 'none'; img-src data:; sandbox";
 if(req.headers['if-none-match']===entry.etag){delete h['Content-Length'];res.writeHead(304,h);return res.end()}
 res.writeHead(200,h);return res.end(req.method==='HEAD'?undefined:entry.bytes);
}
function previewRecovery(){
 const attempts=new WeakMap();
 document.addEventListener('error',e=>{
  const img=e.target;if(!(img instanceof HTMLImageElement))return;
  let src;try{src=new URL(img.getAttribute('src'),location.href)}catch{return}
  if(src.origin!==location.origin||!src.pathname.startsWith('/preview/'))return;
  const n=attempts.get(img)||0;if(n>=3)return;
  attempts.set(img,n+1);
  setTimeout(()=>{if(!img.isConnected||img.complete&&img.naturalWidth>0)return;
   src.searchParams.set('_preview_retry',String(n+1));img.src=src.href;
  },[1200,4000,9000][n]);
 },true);
}

const feedbackInvite=`<section class="shell" aria-labelledby="feedback-title" style="margin-block:36px"><div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center;justify-content:space-between;background:#17211e;color:white;border-radius:16px;padding:clamp(22px,4vw,48px)">
<div style="flex:1 1 330px"><strong style="letter-spacing:.14em;color:#d8ed79;font-size:12px">FEEDBACK</strong>
<h2 id="feedback-title" style="color:white;text-transform:none;font:700 clamp(25px,3vw,38px)/1.1 system-ui;letter-spacing:-.04em;margin:10px 0">What should we make next?</h2>
<p style="color:#e1e6de;line-height:1.5;margin:0;max-width:55ch">Request an asset, suggest a change to a listing, or tell us how the shop worked for you.</p></div>
<a href="/feedback" style="background:#d8ed79;color:#17211e;text-decoration:none;padding:15px 22px;border-radius:30px;font:bold 16px system-ui">Take the short survey <span aria-hidden="true">→</span></a></div></section>`;
const questions=[
 ['experience','How was your visit?','What worked well? What could be easier?'],
 ['requests','What would you like us to add?','A specific prop, furniture style, texture or collection…'],
 ['listings','What would make an existing listing more useful?','Name the item and suggest a file format, view, dimension or detail.'],
 ['discovery','Where did you first hear about Digital Design Supply?','Pinterest, Instagram, a search, a colleague…'],
 ['motivation','What made you want to visit?','Was there a particular image, project or problem that brought you here?']
];
const encodeFeedback=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const optionalFields=[
 ['name','Name','text','name',100],
 ['email','Email address','email','email',200],
 ['phone','Phone number','tel','tel',50],
 ['link','Website or reference link','text','url',600],
 ['order','Order number or order details','text','off',250]
];
function privateFeedback(answers,details){
 const record={'Submitted (UTC)':new Date().toISOString()};
 for(const [key,label] of [...optionalFields,...questions])record[label]=details[key]||answers[key]||'';
 const key=crypto.randomBytes(32),iv=crypto.randomBytes(12);
 const wrapped=crypto.publicEncrypt({key:"-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApbU+KtkiaxZZCCycOc/s\nxVP1IMUu6FsDrJ6a9KZWtSSK3dk6XBgCoNITrvf/ddWkSkJUzL4WIBdjj1CuGo2m\nsDFzwlb0kIgdFWbtyMbBb0SMupVRwgmdiszu8MpvvC7IGgl6vi6f8C46spMcZwTV\n8rUymhEkqhriRaE+DJHAywHvTphTfE0GtlpXdLmd9DecQ/QzPf3GGa7hX5IGfAau\nGnja78xuLEMPR1bER8OhVc3ZLrOjtXxDcwxjkFWYkInBzJs1GOqOmp8HNMza6PB3\nb/3bDUXjSWSei9PZjQ0e2Hy2uZxQdtmdXz6CPFutbAd+Q2VJbTMwfaCTXYZjA9vH\ncwIDAQAB\n-----END PUBLIC KEY-----\n",oaepHash:'sha256'},key);
 const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
 return Buffer.concat([wrapped,iv,cipher.update(JSON.stringify(record),'utf8'),cipher.final(),cipher.getAuthTag()]).toString('base64');
}
// Survey-only CSRF protection supports browsers that omit or null the Origin header.
const surveySecret=crypto.randomBytes(32);
function surveyHost(req,publicOrigin=origin){
 const host='https://'+String(req.headers.host||'');
 return publicOrigin===storeDomain?(host===storeDomain||host===previousStore):Boolean(publicOrigin&&host===publicOrigin);
}
function surveyCookie(req){return (req.headers.cookie||'').match(/(?:^|;\s*)sf_survey=([a-f0-9]{64})(?:;|$)/)?.[1]}
function surveyToken(nonce,host){return crypto.createHmac('sha256',surveySecret).update('feedback:'+host+':'+nonce).digest('hex')}
function surveyAuthorized(req,form,publicOrigin=origin){
 if(!surveyHost(req,publicOrigin)||req.headers['sec-fetch-site']==='cross-site')return false;
 const from=req.headers.origin;
 if(from&&from!=='null'&&!sameStoreOrigin(req,publicOrigin))return false;
 const nonce=surveyCookie(req),token=form.get('_survey_token')||'';
 return Boolean(nonce&&/^[a-f0-9]{64}$/.test(token)&&crypto.timingSafeEqual(Buffer.from(token,'hex'),Buffer.from(surveyToken(nonce,req.headers.host),'hex')));
}
function survey(req,res,status=200,msg='',values={}){
 const nonce=surveyCookie(req)||crypto.randomBytes(32).toString('hex');
 res.setHeader('Set-Cookie','sf_survey='+nonce+'; Path=/feedback; HttpOnly; Secure; SameSite=Lax; Max-Age=86400');
 const csrf=surveyToken(nonce,req.headers.host);
 const optional=optionalFields.map(([key,label,type,auto,max])=>`<label>${label}<input type="${type}" name="${key}" maxlength="${max}" autocomplete="${auto}" value="${encodeFeedback(values[key]||'').replaceAll('"','&quot;')}"></label>`).join('');
 const fields=questions.map(([key,label,hint])=>`<label>${label}<textarea name="${key}" rows="2" maxlength="350" placeholder="${hint}">${encodeFeedback(values[key]||'')}</textarea></label>`).join('');
 page(res,status,`<style>label{display:block;font-weight:680;margin:20px 0}fieldset{min-width:0;margin:30px 0 22px;padding:0 18px 6px;background:#f7f8f3;border:1px solid var(--line);border-radius:12px}legend{font-weight:750;font-size:20px;line-height:1.2}textarea,input:not([hidden]){display:block;width:100%;resize:vertical;font:400 16px/1.45 system-ui;border:1px solid #8d9994;border-radius:8px;margin-top:6px;padding:12px;color:var(--ink)}textarea:focus,input:focus{outline:3px solid #739b37}textarea::placeholder{color:#646c68}.btn{cursor:pointer}</style>
 <div class="eyebrow">Digital Design Supply · Visitor survey</div><h1>Help shape the shop</h1>
 <p>Answer any one question or all five. We use your suggestions to improve the shop and choose what to make next.</p>
 <p style="font-size:14px">We send your response, including any optional details, directly to the shop owner by email through a private server log. We may summarize feedback in internal reports.</p>
 ${msg?'<p role="alert" style="color:#993322;font-weight:bold">'+msg+'</p>':''}
 <form method="post" action="/feedback" autocomplete="off"><input type="hidden" name="_survey_token" value="${csrf}"><input hidden name="website" tabindex="-1">${fields}<fieldset><legend>More details (optional)</legend><p>Want us to follow up? Leave your email or phone number. You can also share a reference link or tell us which order you’re writing about.</p><p style="font-size:14px">These details are encrypted and kept out of our reports. For order questions, a reference number is enough. Never enter payment details or passwords.</p>${optional}</fieldset><button class="btn" type="submit">Send feedback</button></form>`, 'Visitor feedback');
}
const feedbackLimits=new Map();
async function submitSurvey(req,res){
 if(!surveyHost(req)||req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/x-www-form-urlencoded')return survey(req,res,403,'Open the survey from the shop and try again.');
 let form;
 try{form=new URLSearchParams((await rawBody(req,36000)).toString())}catch{return survey(req,res,400,'Please shorten your answers.')}
 const answers=Object.fromEntries(questions.map(([key])=>[key,(form.get(key)||'').replace(/[\x00-\x1f\x7f\u2028\u2029]+/g,' ').trim()]));
 const details=Object.fromEntries(optionalFields.map(([key])=>[key,(form.get(key)||'').replace(/[\x00-\x1f\x7f]+/g,' ').trim()]));
 const values={...answers,...details},lines=Object.values(answers);
 if(!surveyAuthorized(req,form))return survey(req,res,403,'Your survey session expired or could not be verified. Your answers are preserved; please press Send feedback again.',values);
 if(form.get('website')||!lines.some(Boolean))return survey(req,res,422,'Please answer at least one question.',values);
 if(lines.some(s=>s.length>350)||optionalFields.some(([key,,,,max])=>details[key].length>max))return survey(req,res,422,'Please shorten your response to fit the field limits.',values);
 if(details.email&&!/^[^\s@]+@[^\s@]+$/.test(details.email))return survey(req,res,422,'Please check the email address or leave it blank.',values);
 const summary=Object.fromEntries(Object.entries(answers).map(([k,v])=>[k,/@|https?:|www\.|(?:\d[\s().-]*){7}|\b(?:\d{1,3}\.){3}\d{1,3}\b|cs_(?:test|live)_|\border\s*(?:#|number|id|no\.)/i.test(v)?'[private answer]':v]));
 const now=Date.now(),ip=req.headers['cf-connecting-ip']||String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').pop().trim();
 for(const [k,until] of feedbackLimits)if(until<=now)feedbackLimits.delete(k);
 const bucket=hash('survey:'+ip),duplicate=hash(bucket+JSON.stringify(values));
 if(!feedbackLimits.has(duplicate)){
  if(feedbackLimits.has(bucket)||feedbackLimits.size>4000)return survey(req,res,429,'Please wait a minute and try again.',values);
  feedbackLimits.set(bucket,now+60000);feedbackLimits.set(duplicate,now+600000);
  // Each accepted submission has a single encrypted record for owner email delivery.
  console.log('SF_PRIVATE '+privateFeedback(answers,details));
  console.log('SF_FEEDBACK '+Buffer.from(JSON.stringify(summary)).toString('base64'));
 }
 res.writeHead(303,{...headers,Location:'/feedback/thanks'});res.end();
}
function internalTraffic(req){
 return /(?:^|;\s*)sf_internal=1(?:;|$)/.test(req.headers.cookie||'')||/bot|crawler|spider|headless|preview|facebookexternalhit|meta-externalagent|meta-externalfetcher|curl\/|wget\/|python-requests|lighthouse|uptimerobot/i.test(req.headers['user-agent']||'');
}

// Public catalog details only. Keep delivery identifiers and private paths server-side.
function productSpecs(p,summaryOnly=false) {
  const models = [['SKP','SketchUp model'],['BLEND','Blender model'],['FBX','3D model for Cinema 4D and other apps'],['OBJ','3D model with texture files'],['MTL','Material definitions for the OBJ model']];
  const prints = [['STL','Full-size print mesh in millimeters'],['3MF','Full-size print model in millimeters']];
  const extras = [['RB','SketchUp Ruby scripts'],['JSON','Model data'],['TXT','User guide']];
  const cad = ['DXF','Front, right, rear and top views'];
  const docs = [['JPG','Collection image'],['TXT','Guide and license']];
  const specs = {
    "spool-201-202-outdoor-set":{"intro":"The woven lounge chair pairs a cream frame with taupe webbing. The two-seat sofa has a charcoal frame and ivory cushions. Get both digital models for $4.99 and save $0.99.","download":"Two ZIPs · 40.6 MB chair and 37.4 MB sofa","groups":[["3D models",[["SKP","5 chair scenes and 8 sofa scenes"],["BLEND, FBX, OBJ + MTL, GLB","Separate models for each piece"]]],["Drawings and images",[["DXF","Two full-scale drawings in inches, seven views each"],["PNG","14 transparent views at 300 ppi"]]],["3D printing",[["STL + 3MF","Both pieces at full size in millimeters"]]]],"note":"Independent digital models. No physical furniture is included.","previews":[["Lounge chair details","/chairs?product=spool-201-outdoor-lounge-chair"],["Two-seat sofa details","/sofas?product=spool-202-outdoor-sofa"]]},
    "carver-round-nero-dining-table":{"intro":"Four marble-veined ceramic panels meet at the center. A solid charcoal edge follows the curve of the tabletop. Digital download only.","size":"139.5 cm diameter × 73 cm high","download":"29.9 MB ZIP","reference":"https://casadesigngroup.com/products/carver-round-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","7 transparent views at 2048 × 2048 px"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/carver-round-nero-dining-table-views.jpg"],["CAD drawing","/preview/carver-round-nero-dining-table-cad.jpg"]],"note":"Independent visualization model. Includes the dark ceramic version only.","referenceStore":"Casa Design Group"},
    "carver-round-teak-dining-table":{"intro":"Slatted teak runs in alternating directions around a central parasol opening. A dark aluminum frame supports the four sections. Digital download only.","size":"139.5 cm diameter × 73 cm high","download":"32.7 MB ZIP","reference":"https://casadesigngroup.com/products/carver-round-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches"],["PNG","7 transparent views at 2048 × 2048 px"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/carver-round-teak-dining-table-views.jpg"],["CAD drawing","/preview/carver-round-teak-dining-table-cad.jpg"]],"note":"Independent visualization model. Includes the natural teak version only.","referenceStore":"Casa Design Group"},
    "antique-bronze-patio-table":{"intro":"An openwork tabletop sits on four curved legs joined by a decorative stretcher. The center opening accommodates a patio umbrella. Includes one table. Digital download only.","size":"48.23″ diameter × 28.35″ H · 2.17″ center opening","download":"32.1 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Front, top and bottom at 1:1 in inches, plus a perspective"],["PNG","4 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antique-bronze-patio-table-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-table-cad.jpg"]],"note":"Also available in the Antique Bronze Patio Dining Set with four chairs and a table for $4.99."},
    "spool-201-outdoor-lounge-chair":{"intro":"Taupe bands cross around the back of this outdoor chair, leaving the cream steel loops exposed at the arms. A sand seat cushion and two overlapping pillows in sand and slate complete the model. Digital download only.","size":"106 W × 94 D × 79 H cm · 38 cm seat height","download":"40.6 MB ZIP","reference":"https://casadesigngroup.com/products/spool-201-lounge-chair","referenceType":"chair","groups":[["3D models",[["SKP","Five saved SketchUp scenes"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Get both pieces for $4.99","/?product=spool-201-202-outdoor-set"],["Model views","/preview/spool-201-outdoor-lounge-chair-revb-views.jpg"],["CAD drawing","/preview/spool-201-outdoor-lounge-chair-revb-cad.jpg"]],"note":"Independent visualization model. The weave and upholstery are approximated from photographs.","referenceStore":"Casa Design Group"},
    "spool-202-outdoor-sofa":{"intro":"Charcoal padded straps weave around the curved steel frame of this two-seat outdoor sofa. An ivory bench cushion and three loose pillows complete the model. Digital download only.","size":"71.7″ W × 38.2″ D × 34.5″ H with pillows · 31.1″ frame · 15″ seat height","download":"37.4 MB ZIP","reference":"https://casadesigngroup.com/products/spool-202-sofa","referenceType":"sofa","groups":[["3D models",[["SKP","Eight saved SketchUp scenes"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 300 ppi, up to 2214 pixels wide"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Get both pieces for $4.99","/?product=spool-201-202-outdoor-set"],["Model views","/preview/spool-202-outdoor-sofa-views.jpg"],["CAD drawing","/preview/spool-202-outdoor-sofa-cad.jpg"]],"note":"Independent visualization model. Strap profiles and upholstery are approximated from photos.","referenceStore":"Casa Design Group"},
    "flows-3-seater-outdoor-sofa":{"intro":"Two wide seat cushions rest on a dark teak and aluminum frame. Eight loose pillows in sea glass and deep green contrast with the oatmeal weave. Digital download only.","size":"101.8″ W × 36.6″ D × 28.7″ H · 15.2″ seat height","download":"36.5 MB ZIP","reference":"https://casadesigngroup.com/products/flows-3-seater-sofa","referenceType":"sofa","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL and four fabric textures"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Six orthographic views at 1:1 in inches and an isometric view"],["PNG","7 transparent views at 300 ppi, up to 2250 pixels wide"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/flows-3-seater-outdoor-sofa-views.jpg"],["CAD drawing","/preview/flows-3-seater-outdoor-sofa-cad.jpg"]],"note":"Independent visualization model. Fabric weaves and frame profiles are approximated from photos.","referenceStore":"Casa Design Group"},
  "geometric-half-moon-bookcase-set":{"intro":"Two mirrored bookcases form a circle around the center shelves. Place them together or separate them to frame a doorway or fireplace. Each unit has nine wood-grain shelves in a black metal frame. Digital download only.","size":"78.4″ W × 11.8″ D × 70.9″ H together · 39.2″ W per unit","download":"37.9 MB ZIP","reference":"https://www.amazon.com/dp/B0C9JBP1F3","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Full scale in inches, six views of the pair and two individual front elevations"],["PNG","Nine transparent views at 300 ppi, up to 2580 × 2520 px"]]],["3D printing",[["STL + 3MF","Separate left and right units at full scale in millimeters"]]]],"previews":[["Model views","/preview/geometric-half-moon-bookcase-set-views.jpg"],["CAD drawings","/preview/geometric-half-moon-bookcase-set-cad.jpg"]],"note":"Wood grain, hardware and unmarked dimensions are approximate. Wall restraints and decor are excluded.","referenceStore":"Amazon"},
  "sunmory-tree-bookcase":{"intro":"Six angled shelves alternate left and right like branches along a central spine. An adjustable shelf divides the open base into two cubbies. The narrow bookcase has a rustic brown wood-grain finish. Digital download only.","size":"14.57″ W × 7.87″ D × 47.4″ H","download":"17.9 MB ZIP","reference":"https://www.amazon.com/dp/B0C88XTSMM","referenceType":"bookcase","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Full-scale drawing in inches with six orthographic views and one isometric view"],["PNG","Seven transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/tree-bookcase-views.jpg"],["CAD drawings","/preview/tree-bookcase-cad.jpg"]],"note":"Wood grain, panel thicknesses and hardware are approximations.","referenceStore":"Amazon"},
    "antinomia-dining-table":{"intro":"A round travertine top slots into a dark walnut block above two curved supports. Includes three table sizes. Digital download only.","size":"Ø 160, 180 and 210 cm · 75 cm high","download":"95.2 MB ZIP","reference":"https://casadesigngroup.com/products/emmemobili-antinomia-dining-table-italian-luxury-furniture","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Three full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","21 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antinomia-dining-table-views.jpg"],["CAD drawings","/preview/antinomia-dining-table-cad.jpg"]],"note":"The wood block projects 6 cm beyond the top. Overall widths are 166, 186 and 216 cm. Independent visualization with recreated finishes and estimated joint details.","referenceStore":"Casa Design Group"},
    "lyncohome-walnut-lift-top-coffee-table":{"intro":"Use the closed table in a seating plan or show the raised work surface, twin lift arms and three storage compartments. Both positions come in one digital download.","size":"43.3″ W × 18.9″ D × 17″ H closed · 25.7″ D × 22.5″ H open","download":"86.0 MB ZIP","reference":"https://www.amazon.com/dp/B0FPQ864QH","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Two full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","14 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Closed views","/preview/lyncohome-walnut-lift-top-coffee-table-closed-views.jpg"],["Open views","/preview/lyncohome-walnut-lift-top-coffee-table-open-views.jpg"],["Closed CAD","/preview/lyncohome-walnut-lift-top-coffee-table-closed-cad.jpg"],["Open CAD","/preview/lyncohome-walnut-lift-top-coffee-table-open-cad.jpg"]],"note":"Independent visualization. Lift hardware, horizontal travel and walnut grain are estimated from the product photos.","referenceStore":"Amazon"},
    "corvus-oval-dining-table":{"intro":"A slim oval porcelain top rests on four angled iroko legs joined by crossed rails. Both sizes are included for outdoor dining plans, renderings and drafting. Digital download only.","size":"200 × 120 cm and 240 × 137 cm · 75 cm high","download":"86.0 MB ZIP","reference":"https://casadesigngroup.com/products/corvus-oval-dining-table","referenceType":"table","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Two full-scale drawings in inches, each with six orthographic views and an isometric view"],["PNG","14 transparent views at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/corvus-oval-dining-table-views.jpg"],["CAD drawings","/preview/corvus-oval-dining-table-cad.jpg"]],"note":"Independent visualization. Frame details and finishes are estimated from photographs.","referenceStore":"Casa Design Group"},
    "antique-bronze-patio-chair":{"intro":"A lattice seat, arched back and scroll arms frame this cast-aluminum patio chair in antique bronze. Includes one chair. Digital download only.","size":"20.4″ W × 19.6″ D × 32″ H","download":"19.0 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp"],["BLEND","Blender"],["FBX","For Cinema 4D and other applications"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","Front, right, rear, left, top and bottom at 1:1 in inches, plus a perspective"],["PNG","7 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Full size in millimeters"]]]],"previews":[["Model views","/preview/antique-bronze-patio-chair-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-chair-cad.jpg"]],"note":"Also available in the Antique Bronze Patio Dining Set with four chairs and a table for $4.99."},
    "antique-bronze-patio-dining-set":{"intro":"A round cast-aluminum table and four matching armchairs in antique bronze. Place the full set or move each piece independently. Digital download only.","size":"82.1″ W × 82.1″ D × 32″ H as arranged · Table Ø 48.23″ × 28.35″ H","download":"79.9 MB ZIP","reference":"https://www.wayfair.com/furniture/pdp/astoria-grand-5-piece-patio-dinning-set-483-metal-table-set-outdoor-cast-aluminum-dinning-set-all-weather-patio-furniture-for-garden-include-4-chairs-and-1-round-patio-table-with-216-umbrella-hole-w124941203.html?piid=782296794","referenceType":"dining set","groups":[["3D models",[["SKP","SketchUp master"],["BLEND","Blender model"],["FBX","Exchange model"],["OBJ","Includes MTL materials"],["GLB","Binary glTF"]]],["Drafting and images",[["DXF","14 orthographic views at 1:1 in inches and 3 reference perspectives"],["PNG","17 transparent images at 2400 × 2400 px, 300 ppi"]]],["3D printing",[["STL + 3MF","Chair, table and full set in each format"]]]],"previews":[["Model views","/preview/antique-bronze-patio-dining-set-views.jpg"],["CAD drawing","/preview/antique-bronze-patio-dining-set-cad.jpg"]],"note":"The table is shown from the front, top and bottom. All four elevations are identical. Allow extra space to pull out the chairs."},
    'caramel-tufted-mid-century-armchair':{
      intro:'Caramel faux leather wraps the tufted seat and gently reclined back. The walnut-stained frame has tapered legs, slim armrests and a curved rail under the seat. Digital download only.',
      size:'24″ W × 27″ D × 29.1″ H · 16.4″ seat height',download:'39.3 MB ZIP',
      reference:'https://www.wayfair.com/furniture/pdp/17-stories-havva-2165-wide-tufted-artificial-leather-mid-century-modern-armchair-w004506059.html?piid=1174366874%2C1325374794',referenceType:'chair',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scaling notes']]]],
      previews:[['Four model views','/preview/caramel-tufted-mid-century-armchair-views.jpg'],['CAD drawing','/preview/caramel-tufted-mid-century-armchair-cad.jpg']],
      note:'For a 1:24 miniature, scale the chair uniformly to 25.4 mm wide. Check supports under the seat and armrests in your slicer. No physical test print was made.'
    },
    'black-quilted-executive-chair':{
      intro:'A diamond-quilted back, contrast stitching and padded flip-up arms distinguish this black faux leather office chair. The model shows both arms down and the seat at its lowest setting. Digital download only.',
      size:'29″ W × 29″ D × 45″ H · 18″ seat height',download:'36.7 MB ZIP',
      reference:'https://www.wayfair.com/furniture/pdp/inbox-zero-loriece-ergonomic-executive-chair-with-flip-up-armrests-w110110152.html?piid=268220829',referenceType:'chair',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scaling notes']]]],
      previews:[['Four model views','/preview/black-quilted-executive-chair-views.jpg'],['CAD drawing','/preview/black-quilted-executive-chair-cad.jpg']],
      note:'For a 1:24 miniature, set the height to 47.625 mm and scale uniformly. The print files retain the raised quilting and omit fine thread strands. Check supports in your slicer. No physical test print was made.'
    },
    'dark-mahogany-bentwood-chair':{
      intro:'A classic dark mahogany bentwood chair with a double-loop back, recessed round seat and continuous curved under-seat support.',
      size:'16.5″ W × 20″ D × 35″ H',download:'31.7 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Four orthographic views at 1:1 scale in inches'],['PNG','Five transparent views at 300 DPI']]],['3D printing',prints],['Supporting files',[['PNG','Mahogany woodgrain texture'],['TXT','Setup and import notes']]]],
      previews:[['Rear view','/preview/dark-mahogany-bentwood-chair-rear.jpg'],['CAD drawing preview','/preview/dark-mahogany-bentwood-chair-cad.png']],
      note:'Scale uniformly for miniature printing and check supports and joints in your slicer. Physical test print not performed.'
    },
    'stone-gray-cloud-sectional-with-ottoman':{
      intro:'Six deep seats, low pillow arms and stone gray chenille give this L-shaped sofa its soft profile. Rearrange the modules or move the ottoman to fit your scene. Digital download only.',
      reference:'https://www.wayfair.com/furniture/pdp/latitude-run-oversized-sectional-couchesl-shape-cloud-sofa-with-ottomandeep-seat-couch-for-living-room-apartment-w122887054.html?piid=303596149',
      size:'132″ W × 103.2″ D × 42″ H · 21″ seat height',download:'55.3 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Nine transparent views at 300 dpi. Eight are 2400 px wide, plus an 1800 px view of the ottoman alone.']]],['3D printing',prints],['Documentation',[['TXT','Setup, import and scale guides']]]],
      previews:[['Four model views','/preview/stone-gray-cloud-sectional-views.jpg'],['CAD drawing','/preview/stone-gray-cloud-sectional-cad.jpg']],
      note:'Model dimensions are approximate. The return depth and ottoman measurements are estimated from the reference. For a 1:24 miniature, scale all seven parts together to 139.7 mm overall width. Check supports in your slicer. No physical test print has been made.'
    },
    'cognac-tufted-mid-century-sofa':{
      intro:'Two broad seat cushions, a four-button tufted back and a pair of cylindrical bolsters give this cognac leather sofa its low, tailored profile. Tapered walnut legs support the frame.',
      size:'86.5″ W × 37.5″ D × 34.5″ H · 19.25″ seat height',download:'35.5 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup and import notes']]]],
      previews:[['Four model views','/preview/cognac-tufted-sofa-views.jpg'],['CAD drawing','/preview/cognac-tufted-sofa-cad.jpg']],
      note:'For a 1:24 miniature, set the width to 91.55 mm and scale uniformly. Check fine details and supports in your slicer. This model has not been physically test printed.'
    },
    'cognac-leather-rolled-arm-sofa':{
      intro:'A seven-foot sofa with a curved back, three fitted cushions, pleated rolled arms and brass nailheads. The matching Cognac Leather Rolled-Arm Club Chair is sold separately.',
      size:'84″ W × 37″ D × 38″ H',download:'83.9 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Front, right, rear and plan views at 1:1 in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints],['Documentation',[['TXT','Setup and import notes']]]],
      previews:[['Four model views','/preview/cognac-sofa-views.jpg'],['CAD drawing','/preview/cognac-sofa-cad.jpg']],
      note:'For a 1:24 miniature, set the print width to 88.9 mm and scale uniformly. Check fine details and supports in your slicer. No physical test print was performed.'
    },
    'cognac-leather-rolled-arm-club-chair':{
      intro:'A deep leather club chair with pleated arms, brass nailheads and turned walnut feet.',
      size:'40″ W × 37″ D × 38″ H',download:'104.6 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[['DXF','Four views at 1:1 scale in inches'],['PNG','Five transparent views, 2400 × 2400 px each']]],['3D printing',prints]]
    },
    'victorian-cane-back-armchair':{
      intro:'A carved walnut armchair with a scalloped crest, open cane back and linen seat.',
      size:'Approx. 26.3″ W × 27.4″ D × 41″ H',download:'68.9 MB ZIP',
      groups:[['3D models',models],['Drafting and images',[cad,['PNG','Five transparent views']]],['3D printing',prints]],
      note:'Check the fine cane weave before printing at miniature scale.'
    },
    'burgundy-wingback-chair':{
      intro:'A tufted burgundy leather wingback chair on casters.',
      size:'Approx. 29.2″ W × 29″ D × 46.4″ H',download:'41.1 MB ZIP',
      groups:[['3D models',[...models,['GLB','Binary glTF model'],['DAE','Two COLLADA models']]],['Drafting and images',[['DXF','Front, side, rear and top views'],['PNG','Five transparent views and a grain texture'],['JPG','Six material textures']]],['Supporting files',extras]]
    },
    'amish-shaker-chair':{
      intro:'A ladder-back chair with curved slats, turned posts and a woven rush seat.',
      download:'18.8 MB ZIP',
      groups:[['3D models',[...models,['DAE','COLLADA model']]],['Images and textures',[['JPG','Three wood and rush textures'],['PNG','Five chair views and three bump maps']]],['Supporting files',extras]]
    },
    'floral-archive':{
      intro:'24 small-scale floral wallpapers, from subdued botanical patterns to colorful chintz.',
      size:'24″ × 120″ per panel',download:'12 ZIP files · Approx. 1.06 GB total',
      groups:[['Artwork and formats',[['PNG','Upscaled to 7200 × 36,000 px at 300 dpi'],['SVG','Simplified, scalable vector artwork'],['SVG','Raster-backed artwork']]],['Also included',[['Originals','Source artwork'],['Previews','Horizontal pattern repeats']]]],
      note:'Print a proof first if the wallpaper will be viewed up close.'
    },
    railings:{
      intro:'24 Art Deco railing designs for architectural elevations and scenic compositions.',
      download:'57.9 MB ZIP',groups:[['Included files',[['PNG','24 individual railing designs'],...docs]]]
    },
    gold:{
      intro:'Gold acanthus flourishes for decorative borders and architectural details.',
      download:'6.9 MB ZIP',groups:[['Included artwork',[['Vector','Individual ornament files']]]]
    },
    marble:{
      intro:'A deep teal surface with a marbled pattern.',
      size:'1254 × 1254 px',download:'2.2 MB',groups:[['Included file',[['PNG','One marble texture']]]]
    },
    sample:{
      intro:'Try the sage damask pattern in two formats.',
      download:'393 KB ZIP',groups:[['Included files',[['PNG','2400 × 2400 px artwork'],['SVG','Sage damask artwork'],['TXT','License']]]]
    },
    'metal-bundle':{
      intro:'Gold ornament, railings and decorative accents for period interiors.',
      download:'2 ZIP files and 2 PNGs · 67.8 MB total',
      groups:[['Files by collection',[['Vector','Gold Acanthus Ornaments'],['PNG','24 Art Deco Railings'],['JPG','Railing collection image'],['TXT','Railing guide and license'],['PNG','Antique Gold Double-Ring Frame'],['PNG','Antique Gold Acanthus Crest']]]]
    }
  };
  const item=specs[p.id];
  if(summaryOnly)return item?.intro||p.desc||p.name;
  if(!item) return '<p>'+esc(p.desc)+'</p>';
  const row=([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>';
  const facts=[['Download',item.download]];
  if(item.size)facts.unshift(['Size',item.size]);
  const formats=item.groups.flatMap(([,rows])=>rows.map(([label])=>label));
  const complete=formats.includes('SKP')&&formats.includes('DXF')&&formats.includes('PNG');
  const workflowCopy=complete?'<div class="workflow-pack"><strong>One asset. The complete design workflow.</strong>Use the matching images for concept development and presentation, the 3D models for building and rendering your scene, and the CAD views for drafting and documentation.</div>':formats.includes('SKP')&&formats.includes('PNG')?'<div class="workflow-pack"><strong>Designed for more than one stage.</strong>Use the images for concept development and presentation, and the 3D models to build and render your scene. See the included formats below.</div>':'';
  return '<section class="file-specs"><p>'+esc(item.intro)+'</p>'+workflowCopy+
    (item.reference?'<p class="spec-note"><a href="'+esc(item.reference)+'" target="_blank" rel="noopener noreferrer"><u>View the reference '+esc(item.referenceType||'sofa')+' on '+esc(item.referenceStore||'Wayfair')+'</u> ↗</a><br>For sourcing only. Digital Design Supply is independent and has no affiliation with or endorsement from the manufacturer or retailer.</p>':'')+
    '<dl class="spec-facts">'+facts.map(row).join('')+'</dl>'+
    item.groups.map(([title,rows])=>'<h3>'+esc(title)+'</h3><dl>'+rows.map(row).join('')+'</dl>').join('')+
    (item.note?'<p class="spec-note">'+esc(item.note)+'</p>':'')+
    (item.previews?'<p class="spec-note">'+item.previews.map(([label,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>').join(' · ')+'</p>':'')+'</section>';
}
const specStyle=`<style>
.hero .hero-inner{padding-block:18px 21px;gap:9px}
.hero h1{font-size:clamp(28px,3.4vw,48px);line-height:1.08;letter-spacing:-.045em;max-width:100%;text-wrap:balance}
@media(max-width:760px){.hero .hero-inner{padding-block:13px 15px;gap:8px}.hero h1{font-size:clamp(17px,4.8vw,32px);line-height:1.12;letter-spacing:-.045em}}
.workflow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:6px;padding-top:15px;border-top:1px solid #ffffff30}
.workflow-stage{padding:0 12px 0 0;min-width:0}
.workflow-stage + .workflow-stage{padding-left:14px;border-left:1px solid #ffffff30}
.workflow-stage strong{display:block;color:var(--gold);font-size:14px;line-height:1.25;margin-bottom:5px}
.workflow-stage span{display:block;color:#dce6de;font-size:12px;line-height:1.45}
.workflow-note{font-size:12px;color:#dce6de;margin:0}
.file-specs .workflow-pack{background:#e7ebe3;border-left:3px solid #789332;padding:10px 12px;border-radius:5px;margin:12px 0;font-size:13px;line-height:1.5}
.file-specs .workflow-pack strong{display:block;color:var(--teal);margin-bottom:3px}
.collection-intro{color:var(--muted);font-size:14px;margin:0 0 16px;max-width:750px}
.workflow-stage .workflow-mobile,.workflow-note .workflow-mobile{display:none}
@media(max-width:760px){
 body:not(.seo-page) .demo-banner{padding:3px 8px;font-size:10px;line-height:1.4}
 body:not(.seo-page) .nav{min-height:0;padding-block:4px 2px;gap:0 8px}
 body:not(.seo-page) .nav .dds-logo{width:210px}
 body:not(.seo-page) .nav .bag{min-height:42px;padding:6px 10px}
 body:not(.seo-page) .nav .links{margin-top:0;gap:1px}
 body:not(.seo-page) .nav .links a,body:not(.seo-page) .nav .links button{min-height:42px;align-items:center;padding:6px 7px;font-size:clamp(11px,3vw,13px)}
 .hero .hero-inner{padding-block:12px;gap:7px}
 .hero h1{font-size:clamp(21px,5.4vw,36px);line-height:1.1;text-wrap:balance}
 .hero-bottom{gap:8px}
 .hero-copy .tagline{font-size:13px;line-height:1.3;margin-bottom:3px}
 .hero-copy .intro{font-size:13px;line-height:1.35}
 .hero .actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;gap:7px}
 .hero .btn{min-height:42px;padding:7px 5px;text-align:center;line-height:1.2}
 .workflow{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:0;padding-top:8px}
 .workflow-stage,.workflow-stage+.workflow-stage{padding:0 3px;min-width:0;text-align:center}
 .workflow-stage strong{font-size:12px;line-height:1.2;margin-bottom:3px}
 .workflow-stage .workflow-desktop,.workflow-note .workflow-desktop{display:none}
 .workflow-stage .workflow-mobile,.workflow-note .workflow-mobile{display:block}
 .workflow-stage .workflow-mobile{font-size:11px;line-height:1.22}
 .workflow-note{font-size:11px;line-height:1.3}
 body:not(.seo-page) #shop{padding-top:13px}
 body:not(.seo-page) #shop,body:not(.seo-page) #bundles,body:not(.seo-page) #about{scroll-margin-top:94px}
 body:not(.seo-page) #shop .section-head{margin-bottom:8px}
 body:not(.seo-page) #shop .section-head h2{font-size:26px}
 body:not(.seo-page) #shop .filters{padding:6px 0;gap:6px;margin-bottom:10px;grid-template-columns:minmax(0,1fr)}
 body:not(.seo-page) #shop .categories{flex-wrap:nowrap;overflow-x:auto;max-width:100%;gap:3px;padding-bottom:3px;scrollbar-width:thin}
 body:not(.seo-page) #shop .categories button{flex:none;min-height:40px;padding:6px 9px}
 body:not(.seo-page) #shop .filtertools{gap:5px}
 body:not(.seo-page) #shop .filters input,body:not(.seo-page) #shop .filters select{min-height:40px;padding-block:6px}
}

.detail>div{min-width:0}
.detail h2{text-wrap:balance}
.file-specs{font-size:14px;line-height:1.42;overflow-wrap:anywhere}
.file-specs>p:first-child{font-size:15px;line-height:1.5}
.file-specs dl{margin:0}
.file-specs dl>div{display:grid;grid-template-columns:6.1em minmax(0,1fr);gap:8px;padding:5px 0;border-bottom:1px solid var(--line)}
.file-specs dt{font-weight:700;font-size:13px;align-self:baseline;color:var(--teal)}
.file-specs dd{margin:0}
.file-specs h3{font:750 12px/1.4 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:17px 0 3px;color:var(--teal)}
.file-specs .spec-facts{background:var(--paper);padding:7px 12px;border-radius:7px}
.file-specs .spec-facts>div{padding:3px 0;border:none}
.file-specs .spec-note{font-size:13px;color:#49534e}
@media(max-width:480px){.file-specs dl>div{grid-template-columns:5.3em minmax(0,1fr)}.file-specs .spec-facts{padding:6px 8px}}
</style>`;
function isChair(p){return p.category==='Furniture'&&/chair/i.test(p.name)}
function isSofa(p){return p.category==='Furniture'&&/\b(?:sofa|sectional|couch)\b/i.test(p.name)&&!isChair(p)}
function shopCollection(p){if(p.category==='Furniture'&&/\bbook\s*(?:cases?|shelf|shelves)\b/i.test(p.name))return 'bookcases';return isChair(p)?'chairs':isSofa(p)?'sofas':p.category==='Furniture'&&/\btables?\b/i.test(p.name)?'tables':''}
// New listings can supply any room label. Keep untagged pieces discoverable too.
function productRoom(p){
 if(p.room?.trim())return p.room.trim();
 if(/\b(outdoor|patio|garden|porch|adirondack)\b/i.test(p.name))return 'Outdoor';
 if(/\b(dining|bistro|kitchen)\b/i.test(p.name))return 'Dining';
 if(/\b(office|desk|task|executive)\b/i.test(p.name))return 'Office';
 if(isSofa(p)||/\b(armchair|lounge|club|recliner|wingback)\b/i.test(p.name))return 'Living Room';
 return 'Other';
}

// The index is independent of the filtered grid. Using data-open keeps the
// existing detail window, share links and focus return for all entry points.
function collectionMenu(items,title){
 const rooms=new Map();
 for(const p of items){
  const room=p.room;
  if(!rooms.has(room))rooms.set(room,[]);
  rooms.get(room).push(p);
 }
 const byName=(a,b)=>a.localeCompare(b,'en',{numeric:true,sensitivity:'base'});
 const labels=[...rooms.keys()].sort((a,b)=>(a==='Other')-(b==='Other')||byName(a,b));
 const sections=labels.map(room=>{
  const products=rooms.get(room).sort((a,b)=>byName(a.name,b.name));
  const entries=products.map(p=>
   `<li><button type="button" data-open="${safeHtml(p.id)}" aria-haspopup="dialog">${safeHtml(p.name)}</button></li>`
  ).join('');
  return `<details${rooms.size===1?' open':''}>
   <summary>${safeHtml(room)} <span class="room-count">${products.length}</span></summary>
   <ul>${entries}</ul>
  </details>`;
 }).join('');
 return `<details class="collection-browser" open>
  <summary>Browse by room</summary>
  <nav class="collection-nav" aria-label="${safeHtml(title)} by room">
   <h2>Browse by room</h2>${sections}
  </nav>
 </details>
 <script>
 (() => {
  const menu = document.querySelector('.collection-browser');
  const narrow = matchMedia('(max-width: 760px)');
  const fitMenu = () => { menu.open = !narrow.matches; };
  fitMenu();
  narrow.addEventListener('change', fitMenu);
 })();
 </script>`;
}
// Embedded in each storefront. Only public product metadata is indexed.
function createProductSearch(){
 const tags={
  'antique-bronze-patio-dining-set':'dining set garden',
  'geometric-half-moon-bookcase-set':'bookshelf bookshelves shelving storage office half moon semicircle circular geometric mirrored pair etagere display shelves',
  'sunmory-tree-bookcase':'Sunmory bookshelf bookshelves shelving storage office',
  'antinomia-dining-table':'Emmemobili modern stone Casa Design',
  'lyncohome-walnut-lift-top-coffee-table':'brown storage lift top cocktail table',
  'corvus-oval-dining-table':'Casa Design dining garden',
  'carver-round-nero-dining-table':'Casa Design black circular garden',
  'carver-round-teak-dining-table':'Casa Design brown circular garden',
  'spool-201-outdoor-lounge-chair':'Roda Casa Design woven patio',
  'spool-202-outdoor-sofa':'Roda Casa Design woven patio',
  'flows-3-seater-outdoor-sofa':'Casa Design patio three seater',
  'stone-gray-cloud-sectional-with-ottoman':'Latitude Run L shaped sofa chaise',
  'cognac-tufted-mid-century-sofa':'Corrigan Studio Mariessa brown Napa leather vintage',
  'cognac-leather-rolled-arm-sofa':'brown round arm',
  'caramel-tufted-mid-century-armchair':'17 Stories Havva brown vintage',
  'black-quilted-executive-chair':'Inbox Zero Loriece ergonomic desk task office',
  'dark-mahogany-bentwood-chair':'brown cafe bistro dining',
  'cognac-leather-rolled-arm-club-chair':'brown round arm armchair',
  'victorian-cane-back-armchair':'antique traditional caning',
  'burgundy-wingback-chair':'red desk rolling office caster',
  'amish-shaker-chair':'traditional dining kitchen ladder back'
 };
 const aliases={couch:'sofa',couches:'sofa',settee:'sofa',settees:'sofa',sofas:'sofa',chairs:'chair',armchairs:'armchair',tables:'table',desk:'office',grey:'gray',wooden:'wood',aluminium:'aluminum',bookshelves:'bookshelf',bookshelf:'bookcase',bookcases:'bookcase',garden:'outdoor',patio:'outdoor',exterior:'outdoor',round:'circular',faux:'artificial',midcentury:'mid century',three:'3',upholstered:'upholstery'};
 function words(value){
  return (String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[]).map(w=>aliases[w]||w).join(' ').split(' ').filter(Boolean);
 }
 function close(a,b){
  if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
  if(a.length>b.length)return close(b,a);
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length<b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 }
 const index=new WeakMap();
 function score(p,terms,fuzzy){
  if(!index.has(p)){
   const tokens=new Map();
   for(const [field,weight] of [[p.name,12],[[shopCollection(p),p.material,p.era,p.room,p.category,p.brand,p.manufacturer,p.tags,tags[p.id],p.id.startsWith('antique-bronze-patio-')?'Astoria Grand':''].join(' '),8],[p.desc,3]]){
    for(const w of words(field))if(!tokens.has(w))tokens.set(w,weight);
   }
   index.set(p,{tokens,title:words(p.name).join(' ')});
  }
  const {tokens,title}=index.get(p);
  let total=title===terms.join(' ')?100:0;
  for(const term of terms){
   if(['chair','sofa','table'].includes(term)&&shopCollection(p)!==term+'s')return 0;
   let best=tokens.get(term)||0;
   if(!best)for(const [w,weight] of tokens){
    if(w.startsWith(term)||term.length>=4&&w.includes(term))best=Math.max(best,weight*.65);
    else if(fuzzy&&close(term,w))best=Math.max(best,weight*.2);
   }
   if(!best)return 0;
   total+=best;
  }
  return total;
 }
 const input=$('search'),box=document.createElement('div'),menu=document.createElement('div');
 box.className='search-wrap';
 input.parentElement.before(box);
 box.append(input.parentElement,menu);
 menu.id='product-suggestions';
 menu.hidden=true;
 menu.setAttribute('role','listbox');
 menu.setAttribute('aria-label','Suggested products');
 input.setAttribute('role','combobox');
 input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-controls',menu.id);
 input.setAttribute('autocomplete','off');
 let matches=[],selected=-1;
 function hide(){
  menu.hidden=true;
  selected=-1;
  input.removeAttribute('aria-activedescendant');
  input.setAttribute('aria-expanded','false');
 }
 function suggest(){
  hide();
  if(!input.value.trim()||!matches.length||document.activeElement!==input)return;
  menu.replaceChildren(...matches.slice(0,5).map((p,i)=>{
   const item=document.createElement('div');
   item.id='suggestion-'+i;
   item.setAttribute('role','option');
   item.setAttribute('aria-selected','false');
   item.textContent=p.name;
   item.onmousedown=e=>e.preventDefault();
   item.onclick=()=>openProduct(i);
   return item;
  }));
  menu.hidden=false;
  input.setAttribute('aria-expanded','true');
 }
 function openProduct(i){
  hide();
  detail(matches[i].id);
 }
 input.addEventListener('focus',suggest);
 input.addEventListener('click',suggest);
 input.addEventListener('blur',hide);
 input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&!menu.hidden){e.preventDefault();e.stopPropagation();hide();return}
  if(e.key==='Enter'){
   e.preventDefault();
   if(selected>=0)openProduct(selected);
   else hide();
   return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  if(menu.hidden)suggest();
  if(menu.hidden)return;
  e.preventDefault();
  const items=menu.children,n=items.length;
  selected=e.key==='ArrowDown'?(selected+1)%n:selected<=0?n-1:selected-1;
  for(const item of items)item.setAttribute('aria-selected',String(item===items[selected]));
  input.setAttribute('aria-activedescendant',items[selected].id);
  items[selected].scrollIntoView({block:'nearest'});
 });
 hide();
 return function search(list,q,filtered){
  const terms=words(q);
  matches=list.filter(p=>!collectionPage||shopCollection(p)===collectionPage);
  if(q){
   const ranked=fuzzy=>matches.map(p=>({p,rank:score(p,terms,fuzzy)}))
    .filter(x=>x.rank).sort((a,b)=>b.rank-a.rank||a.p.name.localeCompare(b.p.name)).map(x=>x.p);
   const exact=terms.length?ranked(false):[];
   matches=exact.length||!terms.length?exact:ranked(true);
  }
  suggest();
  if(q||filtered)return {products:matches,groups:[],count:matches.length};
  return groupShopItems(list,catalog,collectionPage);
 };
}

function groupShopItems(matching,catalog,collection){
 const products=matching.filter(p=>shopCollection(p)===collection);
 const groups=[];
 if(!collection){
  for(const id of ['chairs','sofas','tables','bookcases']){
   if(matching.some(p=>shopCollection(p)===id)){
    const items=catalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)===id);
    groups.push({id,items});
   }
  }
 }
 return {products,groups,count:products.length+groups.length};
}
function collectionCards(groups){
 return groups.map(g=>g.id==='bookcases'?bookcaseCollectionCard(g.items):g.id==='tables'?tableCollectionCard(g.items):g.id==='sofas'?sofaCollectionCard(g.items):chairCollectionCard(g.items)).join('');
}
function bookcaseCollectionCard(items){
 const label=items.length+(items.length===1?' design':' designs');
 const tiles=items.map(p=>{
  const src=bookcaseCropIds.includes(p.id)?'/preview/bookcase-collection/'+p.id+'.svg?v=1':image(p);
  return '<div class="table-tile" data-bookcase="'+esc(p.id)+'"><img src="'+esc(src)+'" alt="" title="'+esc(p.name)+'"></div>';
 }).join('');
 return '<a class="product tables-collection bookcases-collection" href="/bookcases" aria-label="Browse Bookcases collection, '+label+'">'+
  '<div class="image tables-collection-art" aria-hidden="true" style="--table-columns:'+Math.ceil(Math.sqrt(items.length))+(items.length===2?';grid-template-columns:1.65fr 1fr':'')+'">'+tiles+'</div>'+
  '<div class="cardbody"><div class="tag">Furniture</div><div class="prodmeta"><h3>Bookcases</h3></div><div class="sub">'+label+'</div><div class="card-actions"><span class="mini primary">View collection <span aria-hidden="true">→</span></span></div></div></a>';
}
function tableCollectionCard(tables){
 const count=tables.length, label=count+' individual '+(count===1?'table':'tables');
 const columns=Math.ceil(Math.sqrt(count));
 const tiles=tables.map(p=>{
  const url=tableCropIds.includes(p.id)?'/preview/table-collection/'+p.id+'.svg?v=1':image(p);
  return '<div class="table-tile" data-table="'+esc(p.id)+'"><img src="'+esc(url)+'" alt="" title="'+esc(p.name)+'"></div>';
 }).join('');
 return '<a class="product tables-collection" href="/tables" aria-label="Browse Tables collection, '+label+'">'+
  '<div class="image tables-collection-art" aria-hidden="true" style="--table-columns:'+columns+'">'+tiles+'</div>'+
  '<div class="cardbody"><div class="tag">Furniture</div><div class="prodmeta"><h3>Tables</h3></div><div class="sub">'+label+'</div><div class="card-actions"><span class="mini primary">View collection <span aria-hidden="true">→</span></span></div></div></a>';
}
function sofaCollectionCard(sofas){
 const count=sofas.length, label=count+' individual '+(count===1?'sofa':'sofas');
 const columns=Math.ceil(count/2);
 const cropped=["spool-202-outdoor-sofa","flows-3-seater-outdoor-sofa",'stone-gray-cloud-sectional-with-ottoman','cognac-tufted-mid-century-sofa','cognac-leather-rolled-arm-sofa'];
 const tiles=sofas.map(p=>'<div class="sofa-tile" data-sofa="'+esc(p.id)+'"><img src="'+esc(cropped.includes(p.id)?'/preview/sofa-collection/'+p.id+'.svg?v=1':image(p))+'" alt="" title="'+esc(p.name)+'"></div>').join('');
 return '<a class="product sofas-collection" href="/sofas" aria-label="Browse Sofas collection, '+label+'">'+
  '<div class="image sofas-collection-art" aria-hidden="true" style="--sofa-columns:'+columns+'">'+tiles+'</div>'+
  '<div class="cardbody"><div class="tag">Furniture</div><div class="prodmeta"><h3>Sofas</h3></div><div class="sub">'+label+'</div><div class="card-actions"><span class="mini primary">View collection <span aria-hidden="true">→</span></span></div></div></a>';
}
function chairCollectionCard(chairs){
 const columns=Math.max(1,Math.ceil(Math.sqrt(chairs.length*1.5)));
 const rows=Math.ceil(chairs.length/columns);
 const tiles=chairs.map(p=>'<div class="chairs-collection-tile" data-chair="'+esc(p.id)+'"><img loading="lazy" src="'+esc(image(p))+'" alt="" title="'+esc(p.name)+'"></div>');
 const mosaic=Array.from({length:rows},(_,i)=>'<div class="chairs-collection-row">'+tiles.slice(i*columns,(i+1)*columns).join('')+'</div>').join('');
 return '<a class="product chairs-collection" href="/chairs" aria-label="Browse Chairs collection, '+chairs.length+' individual chairs">'+
  '<div class="image chairs-collection-art" aria-hidden="true" style="--chair-rows:'+rows+';--chair-columns:'+columns+'">'+mosaic+'</div>'+
  '<div class="cardbody"><div class="tag">Furniture</div><div class="prodmeta"><h3>Chairs</h3></div><div class="sub">'+chairs.length+' individual '+(chairs.length===1?'chair':'chairs')+'</div><div class="card-actions"><span class="mini primary">View collection <span aria-hidden="true">→</span></span></div></div></a>';
}
const collectionStyle=`<style>
.nav-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;justify-self:end;min-width:0}
.website-share{width:42px;height:42px;display:inline-grid;place-items:center;flex:0 0 auto;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:7px}
.website-share:hover,.website-share[data-copied="true"]{background:var(--surface)}
.website-share .share-confirmation,.website-share[data-copied="true"] .share-symbol{display:none}
.website-share[data-copied="true"] .share-confirmation{display:block}
@media(max-width:760px){.nav-actions{grid-column:2;grid-row:1;gap:6px}.website-share{width:42px;height:42px}}
.tables-collection .tables-collection-art{display:grid;grid-template-columns:repeat(var(--table-columns),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:5px;padding:10px;background:#f3eee7}
.table-tile{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;background:#fff}
.tables-collection .table-tile img{display:block;position:static;width:100%;height:100%;object-fit:contain;transform:none!important}
@media(max-width:760px){.tables-collection .tables-collection-art{padding:6px;gap:4px}}
.sofas-collection .sofas-collection-art{display:grid;grid-template-columns:repeat(var(--sofa-columns),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:5px;padding:10px;background:#f3eee7}
.sofa-tile{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;background:white;overflow:hidden}
.sofas-collection .sofa-tile img{display:block;position:static;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;transform:none!important}
.sofas-collection .sofa-tile:first-child:nth-last-child(3){grid-column:1/-1}
@media(max-width:760px){.sofas-collection .sofas-collection-art{padding:6px;gap:4px}}
.chairs-collection .chairs-collection-art{display:grid;grid-template-rows:repeat(var(--chair-rows),minmax(0,1fr));align-items:stretch;gap:5px;padding:10px;background:#f3eee7}
.chairs-collection-row{display:flex;align-items:center;justify-content:center;gap:5px;min-height:0;min-width:0}
.chairs-collection-tile{flex:0 1 auto;height:100%;aspect-ratio:928/1152;position:relative;overflow:hidden;background:#fff;min-width:0;max-width:calc((100% - (var(--chair-columns) - 1)*5px)/var(--chair-columns))}
.chairs-collection .chairs-collection-tile img{position:absolute;width:215.52%;height:138.89%;max-width:none;left:-6.47%;top:-21.61%;object-fit:fill;transform:none!important}
.chairs-collection .chairs-collection-tile[data-chair="amish-shaker-chair"] img{width:auto;height:126%;left:50%;top:-23.1%;object-fit:contain;transform:translateX(-20.6%)!important;clip-path:inset(19% 61.8% 6% 3%)}
.tables-collection .mini.primary,.chairs-collection .mini.primary,.sofas-collection .mini.primary{display:block;width:100%;text-align:center}
.collection-page #bundles,.collection-page #about,.collection-page .categories{display:none}
.collection-page #shop{padding-top:28px;min-height:62vh}
.collection-page .collection-back{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:650;color:var(--teal);margin:0 0 18px}
.collection-page .collection-back:hover{text-decoration:underline;text-underline-offset:3px}
.collection-page .section-head h1{font-size:clamp(36px,4.5vw,60px);letter-spacing:-.055em}
.collection-page .filters .filtertools{width:100%;justify-content:flex-start}
.collection-page .filtertools .searchbox{flex:1;max-width:540px}
/* The window can open with the pointer on the edge of Add to bag. Keep its hit area steady. */
.collection-page .sf-purchase .btn:hover{transform:none}
.collection-layout{display:grid;grid-template-columns:clamp(222px,20vw,282px) minmax(0,1fr);gap:clamp(18px,2vw,32px);align-items:start}
.collection-browser{position:sticky;top:88px;min-width:0;overflow:hidden;background:var(--white);border-radius:var(--radius);box-shadow:0 1px 2px #17211e07}
.collection-browser summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:12px;padding:13px 18px;min-height:50px;font-weight:650;color:var(--teal);font-size:14px}
.collection-browser summary::-webkit-details-marker{display:none}
.collection-browser summary::after{content:"";display:block;width:7px;height:7px;flex:none;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:translateY(-2px) rotate(45deg);margin-right:2px}
.collection-browser details[open]>summary::after,.collection-browser[open]>summary::after{transform:translateY(2px) rotate(225deg)}
.collection-browser>summary,.collection-nav h2{background:var(--teal);color:white;border-radius:var(--radius) var(--radius) 0 0;font-size:15px;letter-spacing:-.02em;font-weight:700;padding:15px 18px;line-height:1.35}
.collection-browser>summary{display:none;justify-content:space-between}
.collection-nav{max-height:calc(100vh - 106px);max-height:calc(100dvh - 106px);overflow-y:auto;scroll-padding-top:54px;border-radius:var(--radius);box-shadow:inset 0 0 0 1px var(--line)}
.collection-nav details{margin-inline:1px}
.collection-nav details+details{border-top:1px solid var(--line)}
.collection-nav details:last-child{margin-bottom:1px}
.collection-nav summary{position:sticky;top:0;gap:14px;background:white}
.collection-nav .room-count{margin-left:auto;font-size:12px;font-weight:600;color:var(--muted);font-variant-numeric:tabular-nums}
.collection-nav summary:hover,.collection-nav button:hover{background:var(--surface)}
.collection-nav details[open] .room-count{color:var(--teal)}
.collection-nav ul{list-style:none;margin:0 12px 13px 18px;padding:0 0 0 6px;border-left:2px solid var(--line)}
.collection-nav button{display:flex;align-items:center;gap:8px;justify-content:space-between;width:100%;text-align:left;overflow-wrap:anywhere;color:var(--teal);background:transparent;padding:9px 8px;min-height:42px;border-radius:6px;font-size:13px;font-weight:520;line-height:1.4;text-wrap:pretty}
.collection-nav button::after{content:"";display:block;flex:none;width:5px;height:5px;border:solid var(--muted);border-width:1.5px 1.5px 0 0;transform:rotate(45deg)}
.collection-nav button:hover{text-decoration:underline;text-underline-offset:3px;color:var(--teal)}
.collection-browser :is(summary,button):focus-visible{outline:3px solid #739b37;outline-offset:-3px}
@media(min-width:761px) and (max-width:1150px){.collection-layout .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){
 .collection-layout{grid-template-columns:minmax(0,1fr);gap:14px}
 .collection-browser{top:108px;z-index:3;border-radius:8px}
 .collection-browser>summary{display:flex;border-radius:8px;min-height:46px;padding:12px 16px;font-size:14px}
 .collection-browser[open]>summary{border-bottom-left-radius:0;border-bottom-right-radius:0}
 .collection-nav{max-height:45vh;max-height:45dvh;border-radius:0 0 8px 8px}
 .collection-nav h2{display:none}
 .collection-nav button{min-height:44px;font-size:14px}
}
@media(max-width:480px){.collection-layout .prodmeta{flex-wrap:wrap}.collection-layout .prodmeta h3{width:100%;overflow-wrap:anywhere}}
@media(max-height:480px){.collection-browser,.collection-nav summary{position:static}.collection-nav{max-height:none}}
@media(max-width:560px){.collection-page .filters .filtertools{flex-wrap:wrap}.collection-page .filtertools .searchbox{flex:1 1 100%;max-width:none}.collection-page .filtertools select{flex:1;max-width:none}.collection-page .section-head{align-items:center}}
</style>`;

// Use the same published catalog for cards, direct links and social previews.
function installWebsiteShare(){
 const button=document.getElementById('websiteShare');if(!button)return;
 const url='https://digitaldesignsupply.com/';
 button.addEventListener('click',async()=>{
  if(typeof navigator.share==='function'){try{await navigator.share({title:'Digital Design Supply',text:'Digital design assets from first concept to final drawing.',url});return}catch(error){if(error?.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(url);button.dataset.copied='true';button.setAttribute('aria-label','Website link copied');button.title='Website link copied';setTimeout(()=>{delete button.dataset.copied;button.setAttribute('aria-label','Share website');button.title='Share website'},2000)}
  catch{window.prompt('Copy the Digital Design Supply website link:',url)}
 });
}
const template=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace('<link rel="icon" type="image/svg+xml" href="/dds-mark.svg">','<link rel="icon" type="image/svg+xml" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">');
const seedStart=template.indexOf('const SEED=')+'const SEED='.length;
const seedEnd=template.indexOf('; const live=',seedStart);
const hiddenIds=new Set(['marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','victorian-bundle','deco','georgian','ornament','victorian']);
const storefrontCatalog=[
 SPOOL_SET,
 HALF_MOON,
 SUNMORY,
 ANTINOMIA,
 LYNCOHOME,
 CORVUS,
 PATIO_TABLE,
 CARVER_NERO,
 CARVER_TEAK,
 SPOOL201,
 PATIO_CHAIR,
 PATIO_LISTING,
 SPOOL202,
 FLOWS,
 SECTIONAL_LISTING,TUFTED_LISTING,SOFA_LISTING,CARAMEL_LISTING,EXECUTIVE_LISTING,BENTWOOD_LISTING,
 CLUB_LISTING,CANE_LISTING,WINGBACK_LISTING,CHAIR_LISTING,FLORAL_ARCHIVE_LISTING,
 ...JSON.parse(template.slice(seedStart,seedEnd))
].filter(p=>!['london','victorian-bundle'].includes(p.id)).map(p=>hiddenIds.has(p.id)?{...p,active:false}:['floral-archive','gold','railings'].includes(p.id)?{...p,price:9}:p)
 .map(p=>shopCollection(p)?{...p,room:productRoom(p)}:p);
const independentNotice='<aside style="max-width:78ch;margin:20px auto 0;padding:16px 0 0;border-top:1px solid currentColor;font-size:13px;line-height:1.55;text-align:left"><strong>Independent Design Resources</strong><p style="margin:6px 0">Digital Design Supply independently creates digital models and design resources for visualization, concept development, rendering and drafting.</p><p style="margin:6px 0">We reference products, manufacturers and retailers to help you identify and source physical items. Digital Design Supply is not affiliated with, sponsored by or endorsed by the manufacturers or retailers we reference.</p>All third-party trademarks and other intellectual property belong to their respective owners.</aside>';
const storeTemplate=template.slice(0,seedStart)+JSON.stringify(storefrontCatalog).replaceAll('<','\\u003c')+template.slice(seedEnd);
const publicTemplate=storeTemplate.replace('</footer>','<div class="shell">'+independentNotice+'</div></footer>');
const promo=require('./promo.cjs');
const sharing=require('./sharing.cjs').createSharing(storefrontCatalog,storeDomain,shopCollection,p=>productSpecs(p,true));

const seoEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Product specs are also used in the server-rendered pages, with the same HTML escaping.
const esc=seoEscape;
const publicListings=storefrontCatalog.filter(p=>p.active&&/^[a-z0-9-]+$/.test(p.id));
const seoById=new Map(publicListings.map(p=>[p.id,p]));
const productPath=p=>'/products/'+p.id;
const listingPath=p=>'/'+shopCollection(p)+'?product='+p.id;
const seoPrice=p=>p.price===0?'Free':'$'+Number(p.price).toFixed(2);
const seoImage=p=>{
 const jpg='/social/'+p.id+'.jpg';
 if(fs.existsSync(path.join(__dirname,'..',jpg)))return jpg;
 if(Object.hasOwn(BRANDED_PREVIEW,p.id))return '/preview/branded/'+p.id+'.svg?v=dds1';
 if(['gold','metal-bundle'].includes(p.id))return '/preview/catalog/'+p.id+'.webp';
 return /^\/preview\/[a-z0-9-]+\.(?:jpg|png|webp|svg)$/.test(p.image)?p.image:'';
};
const seoGroups=[
 {path:'/3d-furniture',title:'3D Furniture Models for SketchUp & Blender',heading:'3D furniture models',description:'Download digital chair, sofa and patio furniture models for SketchUp, Blender and other 3D software. Explore matching images and CAD drawings where included.',intro:'Build furnished scenes without modeling each chair, sofa or table from scratch. Our furniture assets are designed for scenic designers, interior designers, architectural visualizers and 3D artists. Select a model for its exact available file formats, dimensions and matching views.',filter:p=>p.category==='Furniture'},
 {path:'/set-design-assets',title:'Scenic & Set Design Assets for Theatre and Film',heading:'Scenic and set design assets',description:'Digital scenery, furniture, wallpaper, ornament and drafting resources for theatrical scenic design, film production design and immersive environments.',intro:'Develop stage sets, film environments and immersive spaces with digital assets built by designers, for designers. Explore furniture for blocking and renderings, architectural railings, and decorative patterns and ornament for concept boards and scenic artwork. Review each asset’s file formats before purchase.',filter:p=>p.category==='Furniture'||['Architecture','Ornament','Wallpaper','Bundles'].includes(p.category)},
 {path:'/landscape-design-assets',title:'Outdoor Furniture 3D Models & Landscape Design Assets',heading:'Outdoor and landscape design assets',description:'Outdoor patio dining furniture models and architectural details for garden, terrace, courtyard and landscape visualization. Explore SketchUp, Blender, CAD and PNG formats where available.',intro:'Furnish patios, courtyards, terraces and garden scenes with digital outdoor furniture and architectural details. Our current landscape visualization selection focuses on patio seating, tables, dining sets and railing artwork rather than plant, terrain or site-survey models.',filter:p=>p.room==='Outdoor'||p.id==='railings'},
 {path:'/cad-drafting-assets',title:'CAD Furniture Drawings & 2D Design Assets',heading:'CAD and drafting assets',description:'Explore furniture packs with DXF CAD views and transparent PNGs for technical drafting, presentation and visualization.',intro:'Move between presentation and technical documentation with matching CAD and image assets. These furniture packs list DXF drawings and digital images as included formats. Check the exact views, dimensions and scale on each product page.',filter:p=>p.category==='Furniture'&&/\bDXF\b/i.test(p.desc||'')}
];
const seoJson=value=>'<script type="application/ld+json">'+JSON.stringify(value).replace(/</g,'\\u003c')+'</script>';
function seoTitle(p){return p.name+(p.category==='Furniture'?' 3D Model':' Digital Design Asset')+' | Digital Design Supply'}
function seoDescription(p){const base=productSpecs(p,true).replace(/\s+/g,' ').trim();const suffix=p.category==='Furniture'?' Digital 3D furniture asset. See included model, image and drafting formats.':' Digital design download for scenic and visual design.'; const all=base+suffix;return all.length<=165?all:all.slice(0,162).replace(/\s+\S*$/,'')+'…'}
function seoHead(title,desc,canonical,image='',extra=''){
 const e=seoEscape;
 return '<title>'+e(title)+'</title><meta name="description" content="'+e(desc)+'"><link rel="canonical" href="'+e(canonical)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Digital Design Supply"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(desc)+'"><meta property="og:url" content="'+e(canonical)+'"><meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'">'+(image?'<meta property="og:image" content="'+e(storeDomain+image)+'"><meta name="twitter:image" content="'+e(storeDomain+image)+'">':'')+extra;
}
function seoBrowseLinks(){return '<nav class="seo-browse" aria-label="Browse assets by design application">'+seoGroups.map(g=>'<a href="'+g.path+'">'+seoEscape(g.heading)+'</a>').join('')+'</nav>'}
const seoStyles='<style>.seo-browse{display:flex;gap:8px 18px;flex-wrap:wrap;margin:14px 0}.seo-browse a{font-size:13px;font-weight:650;color:var(--teal);text-decoration:underline;text-underline-offset:3px}.seo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:0;list-style:none}.seo-grid a{display:block;text-decoration:none;height:100%;background:#fff;border:1px solid var(--line);border-radius:10px;overflow:hidden;color:var(--ink)}.seo-grid a:hover{border-color:var(--teal);text-decoration:underline}.seo-grid img{display:block;width:100%;aspect-ratio:1.5;object-fit:contain;background:#f3eee7}.seo-grid div{padding:12px;line-height:1.4}.seo-grid strong{display:block}.seo-grid small{color:var(--muted)}.seo-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}.seo-detail img{width:100%;height:auto;max-height:550px;object-fit:contain;background:#f3eee7;border-radius:10px}.seo-detail h1{margin:8px 0 16px}.seo-detail .price{font-size:24px;font-weight:800;margin:8px 0}.seo-detail .btn{display:block;text-align:center}.seo-directory{padding-block:20px;border-top:1px solid var(--line)}.seo-directory summary{cursor:pointer;font-weight:700;color:var(--teal);padding:9px 0}.seo-directory ul{columns:2;list-style:none;padding:0;margin:9px 0}.seo-directory li{break-inside:avoid;padding:4px 0}.seo-directory li a{color:var(--teal);text-decoration:underline;text-underline-offset:3px}.seo-page main{max-width:1180px}.seo-page .panel{padding:clamp(18px,4vw,38px)}.seo-page .file-specs .spec-facts{background:#f7f7f2}@media(max-width:740px){.seo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.seo-detail{grid-template-columns:1fr;gap:17px}.seo-directory ul{columns:1}}@media(max-width:360px){.seo-grid{grid-template-columns:1fr}}</style>';
function seoDirectory(collection){
 const items=collection?publicListings.filter(p=>shopCollection(p)===collection):publicListings;
 return '<section class="shell seo-directory" aria-label="Find digital assets"><h2 style="font-size:22px">Find assets for your project</h2>'+seoBrowseLinks()+'<details><summary>Browse individual '+(collection||'design assets')+'</summary><ul>'+items.map(p=>'<li><a href="'+productPath(p)+'">'+seoEscape(p.name)+'</a></li>').join('')+'</ul></details></section>';
}
function seoCards(items){
 return '<ul class="seo-grid">'+items.map(p=>{const img=seoImage(p);return '<li><a href="'+productPath(p)+'">'+(img?'<img loading="lazy" width="600" height="400" src="'+seoEscape(img)+'" alt="'+seoEscape(p.name+' digital asset preview')+'">':'')+'<div><strong>'+seoEscape(p.name)+'</strong><small>'+seoEscape(p.category)+' · '+seoPrice(p)+'</small></div></a></li>'}).join('')+'</ul>';
}
function seoPage(title,desc,route,body,structured,image=''){
 const head=seoHead(title,desc,storeDomain+route,image,seoJson(structured));
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/dds-mark.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'+head+'<style>'+brandCss+'</style>'+specStyle+seoStyles+'</head><body class="seo-page"><div class="topline">Digital design assets created by designers, for designers.</div><header><a class="brand" href="/" aria-label="Digital Design Supply home"><img src="/dds-logo.svg" width="588" height="112" alt="Digital Design Supply"></a><a class="nav" href="/#shop">Shop collections</a></header><main>'+body+'</main><footer>Digital Design Supply · Digital downloads, not physical products'+independentNotice+'</footer>'+analyticsNotice+'<script src="/analytics-page.js" defer></script></body></html>';
}
function seoCategoryPage(group){
 const items=publicListings.filter(group.filter);
 const breadcrumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:storeDomain+'/'},{'@type':'ListItem',position:2,name:group.heading,item:storeDomain+group.path}]};
 return seoPage(group.title+' | Digital Design Supply',group.description,group.path,'<section class="panel"><a href="/">Home</a><h1>'+seoEscape(group.heading)+'</h1><p>'+seoEscape(group.intro)+'</p>'+seoCards(items)+'<h2>Browse other design assets</h2>'+seoBrowseLinks()+'</section>',breadcrumbs);
}
function seoProductPage(p,canCheckout){
 const category=seoGroups.find(g=>g.path===(p.room==='Outdoor'?'/landscape-design-assets':p.category==='Furniture'?'/3d-furniture':'/set-design-assets'));
 const image=seoImage(p),route=productPath(p),title=seoTitle(p),description=seoDescription(p);
 const product={'@context':'https://schema.org','@type':'Product',name:p.name,description:productSpecs(p,true),sku:p.id,category:p.category,brand:{'@type':'Brand',name:'Digital Design Supply'},url:storeDomain+route,offers:{'@type':'Offer',url:storeDomain+route,price:Number(p.price),priceCurrency:'USD',availability:'https://schema.org/'+(canCheckout?'InStock':'OutOfStock')}};
 if(image)product.image=[storeDomain+image];
 const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:storeDomain+'/'},{'@type':'ListItem',position:2,name:category.heading,item:storeDomain+category.path},{'@type':'ListItem',position:3,name:p.name,item:storeDomain+route}]};
 const related=publicListings.filter(x=>x.id!==p.id&&category.filter(x)).slice(0,6);
 const body='<p><a href="/">Home</a> / <a href="'+category.path+'">'+seoEscape(category.heading)+'</a></p><section class="panel seo-detail"><div>'+(image?'<img src="'+seoEscape(image)+'" alt="'+seoEscape(p.name+' digital design asset preview')+'">':'')+'<p class="price">'+seoPrice(p)+'</p><a class="btn" href="'+seoEscape(listingPath(p))+'">View listing &amp; add to bag</a><p class="muted">Digital download only. '+(canCheckout?'Secure checkout on the storefront.':'Checkout is temporarily unavailable.')+'</p></div><div><div class="eyebrow">'+seoEscape(p.era+' / '+p.category)+'</div><h1>'+seoEscape(p.name+(p.category==='Furniture'?' 3D Model':''))+'</h1>'+productSpecs(p)+'</div></section><section><h2>More '+seoEscape(category.heading.toLowerCase())+'</h2>'+seoCards(related)+seoBrowseLinks()+'</section>';
 return seoPage(title,description,route,body,[product,breadcrumb],image);
}
function seoSitemap(){
 const routes=['/','/chairs','/sofas','/tables','/bookcases',...seoGroups.map(g=>g.path),...publicListings.map(productPath)];
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(r=>'<url><loc>'+seoEscape(storeDomain+r)+'</loc></url>').join('')+'</urlset>';
}
function seoRobots(){return 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /checkout/\nDisallow: /download\nDisallow: /recover\nDisallow: /webhooks/\nSitemap: '+storeDomain+'/sitemap.xml\n'}

const testLayouts=process.argv.includes('--self-test')?new Map():null;
function storefront(collection='',productId=null){
 const layoutKey=collection+':'+enabled();
 let raw=testLayouts?.get(layoutKey);
 if(!raw){
 const title=collection==='bookcases'?'Bookcases':collection==='tables'?'Tables':collection==='sofas'?'Sofas':'Chairs';
 const singular=title.toLowerCase().slice(0,-1);
 raw=publicTemplate.replace("${members.slice(0,4).map",()=>"${p.id===\"spool-201-202-outdoor-set\"?'<img style=\"grid-column:1/-1;object-fit:contain;background:white\" src=\"/preview/spool-201-202-outdoor-set.jpg\" alt=\"Woven Outdoor Lounge Set\">':members.slice(0,4).map").replace("${members.length} collections",()=>"${members.length} ${p.id===\"spool-201-202-outdoor-set\"?\"pieces\":\"collections\"}").replace('<button type="button" data-cat="Wallpaper"', '<button type="button" data-cat="Furniture" aria-pressed="false">Furniture</button><button type="button" data-cat="Wallpaper"').replace('<button type="button" class="bag" id="cartBtn" aria-label="Shopping bag">Bag <span id="bagCount">0</span></button>','<div class="nav-actions"><button type="button" id="websiteShare" class="website-share" aria-label="Share website" title="Share website"><svg class="share-symbol" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/></svg><svg class="share-confirmation" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg></button><button type="button" class="bag" id="cartBtn" aria-label="Shopping bag">Bag <span id="bagCount">0</span></button></div>').replace('</head>',()=>specStyle+collectionStyle+'<script>('+previewRecovery.toString()+')();</script></head>')
 .replace('function initFilters(){',()=>[createProductSearch,isChair,isSofa,shopCollection,groupShopItems,collectionCards,chairCollectionCard,sofaCollectionCard,tableCollectionCard,bookcaseCollectionCard].map(f=>f.toString()).join('\n')+'\nconst bookcaseCropIds='+JSON.stringify(Object.keys(BOOKCASE_COLLECTION_CROPS))+';\nconst tableCropIds='+JSON.stringify(Object.keys(TABLE_COLLECTION_CROPS))+';\nconst collectionPage='+JSON.stringify(collection)+';\nconst searchProducts=createProductSearch();\nfunction initFilters(){')
 .replace("catalog.filter(p=>p.active&&p.kind!=='bundle').map(p=>p[k])","catalog.filter(p=>p.active&&p.kind!=='bundle'&&(!collectionPage||shopCollection(p)===collectionPage)).map(p=>p[k])")
 .replace("&&(!q||[p.name,p.era,p.category,p.material,p.desc].join(' ').toLowerCase().includes(q)));$('count').textContent=list.length+' '+(list.length===1?'collection':'collections');",
  " );const filtered=!!(era||mat||cat!=='All');const grouped=searchProducts(list,q,filtered);list=grouped.products;const displayCount=grouped.count;const noun=q||filtered?'products':collectionPage||'collections';$('count').textContent=displayCount+' '+(displayCount===1?noun.slice(0,-1):noun);")
 .replace("$('products').innerHTML=list.length?list.map(p=>","$('products').innerHTML=displayCount?collectionCards(grouped.groups)+list.map(p=>")
 .replace('No collections match these filters.','No items match these filters.').replace('function detail(id){',()=>productSpecs.toString()+'\nfunction detail(id){').replace('<p>${esc(p.desc)}</p>${members.length?',()=>'${productSpecs(p)}${members.length&&p.id!=="metal-bundle"?').replace('const image=p=>',"const image=p=>p?.id==='lyncohome-walnut-lift-top-coffee-table'?'/preview/lyncohome-walnut-lift-top-coffee-table-reference.jpg':p?.id==='geometric-half-moon-bookcase-set'?'/preview/geometric-half-moon-bookcase-set-reference.jpg':p?.id==='sunmory-tree-bookcase'?"+JSON.stringify(SUNMORY.image)+":p?.id==='spool-201-202-outdoor-set'?'/preview/spool-201-202-outdoor-set.jpg':p?.id==='spool-202-outdoor-sofa'?'/preview/spool-202-outdoor-sofa-reference.jpg':p?.id==='"+FLOWS.id+"'?"+JSON.stringify(FLOWS.image)+":p?.id==='carver-round-nero-dining-table'?'/preview/carver-round-nero-dining-table-reference.jpg':p?.id==='carver-round-teak-dining-table'?'/preview/carver-round-teak-dining-table-reference.jpg':p?.id==='"+ANTINOMIA.id+"'?"+JSON.stringify(ANTINOMIA.image)+":p?.id==='"+CORVUS.id+"'?"+JSON.stringify(CORVUS.image)+":p?.id==='"+PATIO_TABLE.id+"'?"+JSON.stringify(PATIO_TABLE.image)+":p?.id==='"+SPOOL201.id+"'?"+JSON.stringify(SPOOL201.image)+":p?.id==='"+PATIO_CHAIR.id+"'?"+JSON.stringify(PATIO_CHAIR.image)+":p?.id==='"+PATIO_LISTING.id+"'?"+JSON.stringify(PATIO_LISTING.image)+":p?.id==='"+CARAMEL_LISTING.id+"'?"+JSON.stringify(CARAMEL_LISTING.image)+":p?.id==='"+EXECUTIVE_LISTING.id+"'?"+JSON.stringify(EXECUTIVE_LISTING.image)+":p?.id==='"+SECTIONAL_LISTING.id+"'?"+JSON.stringify(SECTIONAL_LISTING.image)+":p?.id==='"+TUFTED_LISTING.id+"'?"+JSON.stringify(TUFTED_LISTING.image)+":p?.id==='"+SOFA_LISTING.id+"'?"+JSON.stringify(SOFA_LISTING.image)+":"+JSON.stringify(Object.keys(BRANDED_PREVIEW))+".includes(p?.id)?'/preview/branded/'+p.id+'.svg?v=dds1':['gold','metal-bundle','marble'].includes(p?.id)?'/preview/catalog/'+p.id+'.webp':").replace("${live?'Continue to checkout':'Checkout coming soon'} ↗",'Checkout').replace("${live?'Taxes may apply at checkout.':'Preview only. No payments or downloads are available yet.'}",'USD · digital downloads after verified checkout.');
 if(collection){
  const items=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)===collection);
  raw=raw.replace('<div class="grid" id="products"></div>',grid=>items.length?
    '<div class="collection-layout">'+collectionMenu(items,title)+grid+'</div>':grid);
  raw=raw.replace('<body>','<body class="collection-page '+collection+'-page">').replace(/<section class="hero">[\s\S]*?<\/section>/,'').replace('<title>Digital Design Supply | Digital design assets created by designers, for designers.</title>','<title>'+title+' | Digital Design Supply</title>').replace('<meta name="description" content="Digital design assets created by designers, for designers.">','<meta name="description" content="Shop individual digital ' +singular+' models, drafting views and 3D design assets at Digital Design Supply.">').replace('href="#" aria-label="Digital Design Supply home"','href="/" aria-label="Digital Design Supply home"').replace('<a href="#shop">Collections</a>','<a href="/#shop">Collections</a>').replace('<a href="#bundles">Bundles</a>','<a href="/#bundles">Bundles</a>').replace('<a href="#about">About</a>','<a href="/#about">About</a>').replace('<div class="section-head"><h2>Shop collections</h2>','<a class="collection-back" href="/#shop">← All collections</a><div class="section-head"><h1>'+title+'</h1>').replaceAll('Search assets','Search '+collection);
 }
 if(!collection){
  raw=raw.replace('<h1>Build worlds. <em>Down to the detail.</em></h1>','<h1>From first concept <em>to final drawing.</em></h1>')
   .replace('Patterns, textures, ornament and architecture for scenic, production and visual design.','More than a 3D model, a CAD drawing or an image. Our coordinated digital assets support the entire design process, from the first idea to the final documentation.')
   .replace('</div></div></div></section>\n<section class="section" id="shop">','</div></div><div class="workflow" aria-label="The complete design workflow"><div class="workflow-stage"><strong>Concept</strong><span class="workflow-desktop">Explore ideas and build mood boards with reference images and textures.</span><span class="workflow-mobile">Images &amp; textures</span></div><div class="workflow-stage"><strong>3D modeling</strong><span class="workflow-desktop">Develop your design with ready-to-use models in multiple formats.</span><span class="workflow-mobile">Multi-format models</span></div><div class="workflow-stage"><strong>Rendering</strong><span class="workflow-desktop">Bring your vision to life with textured models and transparent image assets.</span><span class="workflow-mobile">Textured models &amp; PNGs</span></div><div class="workflow-stage"><strong>Drafting</strong><span class="workflow-desktop">Communicate your design with matching, scaled CAD views.</span><span class="workflow-mobile">Scaled CAD views</span></div></div><p class="workflow-note"><span class="workflow-desktop">Our multi-format furniture packs bring these stages together. Included formats vary by product.</span><span class="workflow-mobile">Coordinated furniture packs. Formats vary by product.</span></p></div></section>\n<section class="section" id="shop">')
   .replace('<h2>Built for the creative process.</h2>','<h2>One asset. Every stage of design.</h2>')
   .replace('Digital Design Supply brings together digital design resources for scenic designers, production designers, artists and visual storytellers.','Digital Design Supply was created by designers, for designers. We know that a single project moves between inspiration, 3D modeling, visualization and technical drafting. You shouldn’t have to source the same object again at every stage.')
   .replace('Browse a collection, combine styles or preview the free sample collection.','Our multi-format furniture packs bring together coordinated 3D models, transparent images and, where listed, CAD drawings, with many formats derived from the same master geometry. That means a consistent design from concept to presentation to documentation, with less time spent rebuilding assets and more time spent designing. Explore each product to see exactly what is included.')
   .replace('<title>Digital Design Supply | Digital design assets created by designers, for designers.</title>','<title>Digital Design Supply | Design Assets from Concept to Drafting</title>')
   .replace('<meta name="description" content="Digital design assets created by designers, for designers.">','<meta name="description" content="Digital design assets created by designers, for designers. Coordinated 3D models, transparent images and CAD drawings support concept development, modeling, rendering and drafting.">');
 }else{
  raw=raw.replace('<span id="count" aria-live="polite"></span></div><div class="filters"','<span id="count" aria-live="polite"></span></div><p class="collection-intro">From concept to final drawing, explore coordinated models, images and drafting assets. See each product for its complete list of included formats.</p><div class="filters"');
 }
 const script='<script>catalog=SEED;bag=bag.filter(id=>catalog.some(p=>p.id===id&&p.active));save("sf-bag",bag);const originalCart=cart;cart=function(){originalCart();const b=$("checkout");if(b){b.textContent="Checkout";const p=b.parentElement.querySelector("p.muted");if(p)p.textContent="USD · digital downloads after verified checkout."}};$("cartBtn").onclick=cart;checkout=async function(){const msg=$("checkoutMessage"),b=$("checkout");b.disabled=true;try{const requestId=crypto.randomUUID();const r=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:bag,requestId})});const d=await r.json();if(!r.ok)throw Error(d.error);location.assign(d.url)}catch(e){msg.textContent=e.message;b.disabled=false}};const owner=$("adminBtn");if(owner)owner.style.display="none";$("demoBanner").textContent='+JSON.stringify(enabled()?'Secure Stripe checkout · instant digital delivery.':'Checkout is temporarily closed.')+';initFilters();render();</script>';
 raw=raw.replace(/<footer\b/i,()=>feedbackInvite+'<footer').replace(/function track\(type,id=''\)\{[^\n]+\}/,()=> 'function track(type,id=\'\'){if(window.sfAnalytics)window.sfAnalytics(type,id);else (window.sfPendingAnalytics=window.sfPendingAnalytics||[]).push([type,id])}').replace('</body>',script+'<script>('+productImageViewer.toString()+')();</script>'+analyticsNotice+'<script>'+analyticsScript()+'for(const a of (window.sfPendingAnalytics||[]))window.sfAnalytics(...a);delete window.sfPendingAnalytics;</script><script>('+installWebsiteShare.toString()+')();</script></body>');
 raw=raw.replace('</head>',()=>seoStyles+(collection?'':'<meta name="google-site-verification" content="gWCZIO1Kxx2k1DbDAsIvuOODFqIVJ4X3ebeufmwTCG0">')+'</head>').replace('<section class="section bundle-section" id="bundles">',()=>seoDirectory(collection)+'<section class="section bundle-section" id="bundles">');
 raw=raw.replace('</head>',`<style>
.search-wrap{position:relative;min-width:130px;grid-column:1/-1;grid-row:1}
.collection-page .search-wrap{flex:1;max-width:540px}
#product-suggestions{position:absolute;left:0;top:calc(100% + 5px);z-index:20;width:max(100%,290px);max-width:88vw;max-height:40vh;overflow:auto;background:var(--white);border:1px solid var(--line);border-radius:9px;box-shadow:0 8px 24px #0002}
#product-suggestions [role=option]{cursor:pointer;font-size:14px;text-align:left;padding:12px;line-height:1.4}
#product-suggestions [role=option]:hover,#product-suggestions [aria-selected=true]{background:var(--ink);color:var(--white)}
@media(max-width:760px){.collection-page .search-wrap{flex:1 1 100%;max-width:none}#product-suggestions{width:100%}}
</style></head>`);
 if(!collection)raw=promo.decorate(raw);
 // The catalog layout is identical for every product in this collection during tests.
 if(testLayouts)testLayouts.set(layoutKey,raw);
 }
 // Keep existing share URLs and product-window behavior. Consolidate duplicate query URLs
 // into the permanent, server-rendered product page for search indexing.
 let decorated=sharing.decorate(raw,productId);
 const product=seoById.get(productId);
 if(product){
  decorated=decorated.replace(/<link rel="canonical" href="[^"]*">/,()=>'<link rel="canonical" href="'+storeDomain+productPath(product)+'">');
 }else{
  const canonical=storeDomain+'/'+collection;
  const title=collection==='bookcases'?'3D Bookcase Models for SketchUp & Blender | Digital Design Supply':collection==='tables'?'3D Table Models for SketchUp & Blender | Digital Design Supply':collection==='chairs'?'3D Chair Models for SketchUp & Blender | Digital Design Supply':collection==='sofas'?'3D Sofa Models for SketchUp & Blender | Digital Design Supply':'3D Models, CAD & Set Design Assets | Digital Design Supply';
  const description=collection==='bookcases'?'Explore bookcase and bookshelf models for SketchUp and Blender with matching scaled CAD drawings and transparent PNG views.':collection==='tables'?'Shop dining and outdoor table models for SketchUp and Blender with scaled CAD drawings and transparent PNG views.':collection==='chairs'?'Shop digital dining, office, living room and outdoor chair models, with matching CAD and PNG views where included.':collection==='sofas'?'Shop digital sofa and sectional 3D furniture models for rendering, concept development and drafting.':'Shop coordinated 3D furniture models, scenic and set design assets, CAD drawings, textures and transparent images for theatre, film and landscape visualization.';
  const extra=productId?'<meta name="robots" content="noindex, follow">':seoJson({'@context':'https://schema.org','@type':'WebSite',name:'Digital Design Supply',url:storeDomain+'/'});
  decorated=decorated.replace(/<title>[^<]*<\/title><meta name="description" content="[^"]*">/,()=>'<title>'+seoEscape(title)+'</title><meta name="description" content="'+seoEscape(description)+'"><link rel="canonical" href="'+canonical+'">'+extra);
 }
 return decorated;
}
const brandAssets=new Map(['dds-logo.svg','dds-logo-reverse.svg','dds-mark.svg'].map(file=>
 ['/'+file,fs.readFileSync(path.join(__dirname,'..',file))]
));
const appleTouchIcon=fs.readFileSync(path.join(__dirname,'..','apple-touch-icon.png'));
function makeServer(deps={}){const call=deps.stripe||stripe,storage=deps.checkFiles||checkFiles,download=deps.openFile||openFile,isEnabled=deps.enabled||enabled,isConfigured=deps.configured||configured;
const previewCache=createPublicPreviewCache(storage,download);
const server=http.createServer(async(req,res)=>{let stage='request';try{const u=new URL(req.url,'http://localhost'),browser=cookie(req);
const nextStore=storefrontRedirect(req,u);
if(nextStore){res.writeHead(302,{...headers,Location:nextStore});return res.end()}
if(u.pathname.startsWith('/promo/')&&await promo.serve(req,res,u.pathname,headers))return;
if(['GET','HEAD'].includes(req.method)&&(u.pathname==='/robots.txt'||u.pathname==='/sitemap.xml')){
 const xml=u.pathname==='/sitemap.xml';res.writeHead(200,{...headers,'Content-Type':xml?'application/xml; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'});
 return res.end(req.method==='HEAD'?undefined:xml?seoSitemap():seoRobots());
}
if(['GET','HEAD'].includes(req.method)){
 const group=seoGroups.find(g=>g.path===u.pathname);
 const productMatch=/^\/products\/([a-z0-9-]+)$/.exec(u.pathname);
 const product=productMatch&&seoById.get(productMatch[1]);
 if(group||product){
  if(req.method==='GET'&&!internalTraffic(req))event('store_view');
  const h={...headers,'Content-Type':'text/html; charset=utf-8'};
  if(!browser)h['Set-Cookie']='sf_prod='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800';
  res.writeHead(200,h);return res.end(req.method==='HEAD'?undefined:group?seoCategoryPage(group):seoProductPage(product,isEnabled()));
 }
}
if(['GET','HEAD'].includes(req.method)&&u.pathname==='/apple-touch-icon.png'){
  res.writeHead(200,{...headers,'Cache-Control':'public, max-age=3600','Content-Type':'image/png','Content-Length':appleTouchIcon.length});
  return res.end(req.method==='HEAD'?undefined:appleTouchIcon);
 }
if(req.method==='GET'&&brandAssets.has(u.pathname)){
 res.writeHead(200,{...headers,'Cache-Control':'public, max-age=3600','Content-Type':'image/svg+xml; charset=utf-8','Content-Security-Policy':"default-src 'none'; sandbox"});
 return res.end(brandAssets.get(u.pathname));
}
if(sharing.serveArt(req,res,u.pathname))return;
const bookcaseCropId=/^\/preview\/bookcase-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&bookcaseCropId&&Object.hasOwn(BOOKCASE_COLLECTION_CROPS,bookcaseCropId)){
 stage='public bookcase collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(bookcaseCropId,previewCache,BOOKCASE_COLLECTION_CROPS[bookcaseCropId]),'image/svg+xml; charset=utf-8')}
const tableCropId=/^\/preview\/table-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&tableCropId&&Object.hasOwn(TABLE_COLLECTION_CROPS,tableCropId)){
 stage='public table collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(tableCropId,previewCache,TABLE_COLLECTION_CROPS[tableCropId]),'image/svg+xml; charset=utf-8')}
const sofaCropId=/^\/preview\/sofa-collection\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&sofaCropId&&Object.hasOwn(SOFA_COLLECTION_CROPS,sofaCropId)){
 stage='public sofa collection thumbnail';return sendPublicPreview(req,res,await brandedPreview(sofaCropId,previewCache,SOFA_COLLECTION_CROPS[sofaCropId]),'image/svg+xml; charset=utf-8')}
const brandedId=/^\/preview\/branded\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1];
if(['GET','HEAD'].includes(req.method)&&brandedId&&brandedId!=='london'&&Object.hasOwn(BRANDED_PREVIEW,brandedId)){
 stage='public branded catalog preview';return sendPublicPreview(req,res,await brandedPreview(brandedId,previewCache),'image/svg+xml; charset=utf-8')}
if(['GET','HEAD'].includes(req.method)&&/^\/preview\/catalog\/(gold|metal-bundle|marble)\.webp$/.test(u.pathname)){
 stage='public central catalog preview';const id=u.pathname.split('/').pop().slice(0,-5),f=CENTRAL_PREVIEWS[id==='metal-bundle'?'gold':id];return sendPublicPreview(req,res,await previewCache.get(f),'image/webp')}
if(['GET','HEAD'].includes(req.method)&&[...Object.keys(SOFA_ART),'/preview/amish-shaker-chair.jpg',CHAIR_LISTING.image,FLORAL_ARCHIVE_LISTING.image,WINGBACK_LISTING.image,CANE_LISTING.image,CLUB_LISTING.image,BENTWOOD_LISTING.image,BENTWOOD_LEGACY_URL,BENTWOOD_REAR_URL,BENTWOOD_CAD_URL].includes(u.pathname)){
 stage='public catalog preview';if(localCards.has(u.pathname))return sendPublicPreview(req,res,localCards.get(u.pathname),'image/jpeg');const f=SOFA_ART[u.pathname]||((u.pathname===BENTWOOD_LISTING.image||u.pathname===BENTWOOD_LEGACY_URL)?BENTWOOD_PREVIEW:u.pathname===BENTWOOD_REAR_URL?BENTWOOD_REAR_PREVIEW:u.pathname===BENTWOOD_CAD_URL?BENTWOOD_CAD_PREVIEW:u.pathname===CLUB_LISTING.image?CLUB_PREVIEW:u.pathname===CANE_LISTING.image?CANE_PREVIEW:u.pathname===WINGBACK_LISTING.image?WINGBACK_PREVIEW:u.pathname===FLORAL_ARCHIVE_LISTING.image?FLORAL_ARCHIVE_PREVIEW:CHAIR_PREVIEW);return sendPublicPreview(req,res,await previewCache.get(f),f===BENTWOOD_CAD_PREVIEW?'image/png':'image/jpeg')}
if(req.method==='POST'&&u.pathname==='/api/analytics')return receiveAnalytics(req,res);
if(req.method==='GET'&&u.pathname==='/analytics-page.js'){res.writeHead(200,{...headers,'Content-Type':'application/javascript; charset=utf-8'});return res.end(analyticsScript())}
if(req.method==='GET'&&u.pathname==='/healthz')return json(res,200,{status:'ok',mode:'production',configurationPresent:isConfigured(),checkoutEnabled:isEnabled(),analyticsAttributionVersion:2});
if(req.method==='GET'&&u.pathname==='/feedback')return survey(req,res);
if(req.method==='POST'&&u.pathname==='/feedback')return await submitSurvey(req,res);
if(req.method==='GET'&&u.pathname==='/feedback/thanks')return page(res,200,'<h1>Thanks for your feedback.</h1><p>Your suggestions help us decide what to add and improve.</p><a class="btn" href="/#shop">Continue browsing</a>','Visitor feedback');
if(['GET','HEAD'].includes(req.method)&&['/','/chairs','/chairs/','/sofas','/sofas/','/tables','/tables/','/bookcases','/bookcases/'].includes(u.pathname)){
 const flag=u.searchParams.get('sf_internal');
 if(flag==='1'||flag==='0'){res.writeHead(303,{...headers,Location:u.pathname,'Set-Cookie':'sf_internal='+flag+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(flag==='1'?31536000:0)});return res.end()}
 if(req.method==='GET'&&!internalTraffic(req))event('store_view');const h={...headers,'Content-Type':'text/html; charset=utf-8'};if(!browser)h['Set-Cookie']='sf_prod='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800';res.writeHead(200,h);return res.end(req.method==='HEAD'?undefined:storefront(u.pathname.split('/')[1],u.searchParams.get('product')))}
if(req.method==='GET'&&u.pathname==='/recover.js'){res.writeHead(200,{...headers,'Content-Type':'application/javascript'});return res.end("const t=location.hash.slice(1);history.replaceState(null,'','/recover');if(t)fetch('/api/recover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:t})}).then(async r=>{const d=await r.json();if(r.ok)location.replace(d.url);else document.getElementById('recovery-status').textContent='This order link is invalid, expired, or temporarily unavailable.'}).catch(()=>{document.getElementById('recovery-status').textContent='Recovery temporarily unavailable. Reopen your original private link to retry.'});")}
if(req.method==='GET'&&u.pathname==='/recover')return page(res,200,'<div class="eyebrow">Order access</div><h1>Recover your downloads</h1><p id="recovery-status">Open the private link from your original order confirmation or receipt to access your files.</p><script src="/recover.js" defer></script><a href="/">Back to shop</a>');
if(req.method==='POST'&&u.pathname==='/api/recover'){
 if(!isConfigured()||!sameStoreOrigin(req))return json(res,403,{error:'Recovery not available.'});
 let d;try{d=await readBody(req)}catch{return json(res,400,{error:'Invalid recovery request.'})}
 const id=recoveryId(d?.token);if(!id||!allowed('recover:'+hash(id)))return json(res,403,{error:'Recovery not available.'});
 if(!await verifyOrder(id,null,call,true))return json(res,403,{error:'Recovery not available.'});
 const remaining=Number(d.token.split('.')[1])-Math.floor(Date.now()/1000);
 res.setHeader('Set-Cookie','sf_recovery='+d.token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+remaining);event('order_recovered',{order:orderRef(id)});return json(res,200,{url:'/checkout/return?session_id='+encodeURIComponent(id)})}
if(req.method==='POST'&&u.pathname==='/webhooks/stripe'){
 stage='receipt webhook';if(!emailConfigured())return json(res,503,{error:'Receipt service not configured.'});
 let raw;try{raw=await rawBody(req)}catch{return json(res,400,{error:'Invalid webhook.'})}
 if(!webhookValid(raw,req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET))return json(res,400,{error:'Invalid signature.'});
 let e;try{e=JSON.parse(raw)}catch{return json(res,400,{error:'Invalid webhook.'})}
 if(e.livemode!==true||!['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(e.type)||e.data?.object?.metadata?.store!=='stagefold-production-v2')return json(res,200,{received:true});
 const id=e.data.object.id,order=await verifyOrder(id,null,call,true);
 if(!order)return json(res,200,{received:true});
 await sendReceipt(order,call);return json(res,200,{received:true})}
if(req.method==='POST'&&u.pathname==='/api/checkout'){
stage='checkout creation';
if(!isEnabled())return json(res,503,{error:'Checkout is not open yet.'});
if(!sameStoreOrigin(req)||!browser)return json(res,403,{error:'Open the Digital Design Supply storefront first.'});
if(!allowed(browser))return json(res,429,{error:'Please try again later.'});
let d;try{d=await readBody(req)}catch{return json(res,400,{error:'Invalid request.'})}
if(!validCart(d))return json(res,400,{error:'Invalid cart.'});
const items=itemsFor(d.ids);
// A standalone free sample does not require a Stripe session. Mixed carts remain paid checkout.
if(items.length===1&&items[0].id==='sample'&&items[0].amount===0){event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_free_checkout':'free_checkout');return json(res,200,{url:'/free-sample'})}
await preflight(items,call,storage);
const s=await call('POST','checkout/sessions',checkoutForm(browser,items,req.headers.origin),'sf-prod-'+hash(browser+':'+d.requestId+':'+d.ids.join(',')));
if(!sessionItems(s,browser)||typeof s.url!=='string'||!s.url.startsWith('https://checkout.stripe.com/'))throw Error('Invalid checkout session');
res.setHeader('Set-Cookie','sf_prod='+browser+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800');event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_checkout_started':'checkout_started',{order:orderRef(s.id),amount:total(items),products:items.map(p=>p.id)});return json(res,200,{url:s.url})}
if(req.method==='GET'&&u.pathname==='/free-sample'){stage='free delivery';
// Only this explicitly public zero-price asset is eligible; never accept a product or file identifier.
if(!isConfigured())return json(res,503,{error:'Free sample temporarily unavailable.'});
if(!allowed('free:'+String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim()))return json(res,429,{error:'Please try again later.'});
const f=PRODUCTS.sample.files[0],token=await storage([f]),body=await download(f,token);
res.writeHead(200,{...headers,'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+customerFilename(f)+'"','Content-Length':String(f.size)});await pipeline(Readable.fromWeb(body),res);event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_free_download_completed':'free_download_completed');return}
if(req.method==='GET'&&u.pathname==='/checkout/return'){
stage='order confirmation';const id=u.searchParams.get('session_id'),recovered=recoveryId(recoveryCookie(req))===id&&validSession(id),order=isConfigured()&&await verifyOrder(id,browser,call,recovered);if(!order){event((req.headers['user-agent']==='StudioSupply-Synthetic-Monitor/1.0'&&internalTraffic(req))?'synthetic_order_verification_denied':'order_verification_denied');return page(res,403,'<div class="eyebrow">Order verification</div><h1>Order access not verified</h1><p>Use the original checkout browser or open the private link from your order receipt. If payment is pending, reload after confirmation.</p><a href="/">Return to Digital Design Supply</a>')}
event('order_verified',{order:orderRef(id),amount:total(order.items),products:order.items.map(p=>p.id)});return page(res,200,orderPage(order))}
if(req.method==='GET'&&u.pathname==='/download'){
stage='paid download verification';const id=u.searchParams.get('session_id'),recovered=recoveryId(recoveryCookie(req))===id&&validSession(id),items=isConfigured()&&await verify(id,browser,call,recovered);if(!items)return json(res,403,{error:'Payment or browser authorization not verified.'});
const index=u.searchParams.get('file');if(!/^(0|[1-9][0-9]*)$/.test(index||''))return json(res,404,{error:'File not found.'});const f=uniqueFiles(items)[Number(index)];if(!f)return json(res,404,{error:'File not found.'});
stage='paid download metadata';const token=await storage([f]);stage='paid download content';const body=await download(f,token);
res.writeHead(200,{...headers,'Content-Type':f.filename.endsWith('.png')?'image/png':'application/zip','Content-Disposition':'attachment; filename="'+customerFilename(f)+'"','Content-Length':String(f.size)});await pipeline(Readable.fromWeb(body),res);event('paid_download_completed',{order:orderRef(id),file:index});return}
return json(res,404,{error:'Not found.'})
 }catch(e){const reason=/^(Stripe request failed: [0-9]{3}|Dropbox (token exchange|metadata|download) failed HTTP [0-9]{3}|Delivery file mismatch|Wrong delivery file|[A-Za-z ]+ transport failure)$/.test(e.message)?e.message:(e.name==='SyntaxError'?'invalid upstream response':'unexpected error');console.error('Stagefold request failed at '+stage+': '+reason);event('request_failure',{stage,reason});if(res.headersSent){res.destroy();return}if((stage.startsWith('public ')&&stage.includes('preview'))||stage==='public sofa collection thumbnail'){res.writeHead(503,{...headers,'Retry-After':'3','Content-Type':'text/plain; charset=utf-8'});return res.end('Preview temporarily unavailable. Please retry.')}if(stage.startsWith('paid download'))return page(res,502,'<h1>Download temporarily unavailable</h1><p>Your existing order can be retried without making another payment. Go back to your order page and select the download again.</p>');return json(res,502,{error:'Checkout or delivery is temporarily unavailable.'})}});
 server.warmPublicPreviews=async()=>{
  const files=[...new Map([SECTIONAL_REFERENCE,TUFTED_REFERENCE,SOFA_PREVIEW,CHAIR_PREVIEW,FLORAL_ARCHIVE_PREVIEW,WINGBACK_PREVIEW,CANE_PREVIEW,CLUB_PREVIEW,BENTWOOD_PREVIEW,...Object.values(CENTRAL_PREVIEWS),...Object.values(SOFA_ART),BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW].map(f=>[f.file,f])).values()];
  let warmed=0;for(let i=0;i<files.length;i+=2){const results=await Promise.allSettled(files.slice(i,i+2).map(f=>previewCache.get(f)));warmed+=results.filter(r=>r.status==='fulfilled').length}
  console.log('Public preview cache warmup: '+warmed+'/'+files.length+' verified images');
 };
 return server;
}
async function selfTest(){const assert=require('node:assert/strict');
{
 const nonce='a'.repeat(64),host=new URL(storeDomain).host;
 const req={headers:{host,cookie:'sf_survey='+nonce}};
 const form=new URLSearchParams({_survey_token:surveyToken(nonce,host)});
 assert(surveyAuthorized(req,form,storeDomain));
 assert(surveyAuthorized({headers:{...req.headers,origin:'null'}},form,storeDomain));
 assert(surveyAuthorized({headers:{...req.headers,origin:storeDomain}},form,storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,origin:'https://example.org'}},form,storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,'sec-fetch-site':'cross-site'}},form,storeDomain));
 assert(!surveyAuthorized({headers:{host}},form,storeDomain));
 assert(!surveyAuthorized(req,new URLSearchParams(),storeDomain));
 assert(!surveyAuthorized({headers:{...req.headers,host:'example.org'}},form,storeDomain));
 console.log('Survey CSRF tests passed: privacy-restricted origins accepted only with valid cookie-bound token');
}
 // Cold-request coalescing, one retry, byte integrity, stale fallback, recovery and expiry.
 {
  let t=1000,reads=0,mode='transient';const events=[];
  const f={file:'test-public-preview',filename:'preview.jpg',size:4};
  const cache=createPublicPreviewCache(async()=>true,async()=>{reads++;
   if(mode==='transient'&&reads===1)return new Response(Buffer.from([1])).body;
   if(mode==='outage')throw Error('Dropbox download failed HTTP 503');
   return new Response(Buffer.from(mode==='updated'?[4,3,2,1]:[1,2,3,4])).body;
  },{now:()=>t,wait:async()=>{},ttl:10,maxStale:10000,maxBytes:64,log:(e)=>events.push(e)});
  const pair=await Promise.all([cache.get(f),cache.get(f)]);
  assert.equal(reads,2);assert.deepEqual(pair[0].bytes,Buffer.from([1,2,3,4]));assert.equal(pair[0].etag,pair[1].etag);
  assert.equal((await cache.get(f)).status,'HIT');assert.equal(reads,2);
  mode='outage';t+=11;
  assert.equal((await cache.get(f)).status,'STALE');
  for(let i=0;i<20&&!events.includes('public_preview_origin_failure');i++)await new Promise(r=>setImmediate(r));assert(events.includes('public_preview_origin_failure'));
  assert.deepEqual((await cache.get(f)).bytes,Buffer.from([1,2,3,4]));
  mode='updated';t+=3001;assert.equal((await cache.get(f)).status,'STALE');
  for(let i=0;i<20&&(await cache.get(f)).status!=='HIT';i++)await new Promise(r=>setImmediate(r));assert.deepEqual((await cache.get(f)).bytes,Buffer.from([4,3,2,1]));assert.equal((await cache.get(f)).status,'HIT');
  assert(events.includes('public_preview_recovered'));t+=10001;mode='outage';await assert.rejects(cache.get(f));
  let denied=0;const mismatch=createPublicPreviewCache(async()=>{denied++;throw Error('Delivery file mismatch')},async()=>{throw Error('unexpected download')},{wait:async()=>{},log:()=>{}});
  await assert.rejects(mismatch.get(f),/Delivery file mismatch/);assert.equal(denied,1);
  console.log('Public preview cache retry, coalescing, stale fallback, expiry and recovery tests passed');
 }

assert.equal(normalizeTraffic({utm_source:'Instagram',utm_medium:'organic',utm_campaign:'shaker_chair',referrer:'internal'},attributionCampaigns).utm_campaign,'shaker-chair');
assert.deepEqual(normalizeTraffic({utm_source:'joe@example.com',utm_medium:'private',utm_campaign:'joe@example.com',referrer:'https://secret.example/path'},attributionCampaigns),{traffic_source:'other-tagged',utm_source:null,utm_medium:null,utm_campaign:null,referrer:null});
assert.equal(normalizeTraffic({referrer:'pinterest'},attributionCampaigns).traffic_source,'pinterest');
assert.equal(normalizeTraffic({},attributionCampaigns).traffic_source,'direct-or-unknown');
assert.equal(coarseReferrer('https://l.instagram.com/private?token=123'),'instagram');
assert.equal(coarseReferrer('https://pinterest.com.attacker.example/path'),'other-external');
assert.equal(coarseReferrer('https://digitaldesignsupply.com/chairs'),'internal');
assert.equal(analyticsDevice('Mozilla iPhone'),'mobile');
assert.equal(analyticsDevice('Mozilla Windows NT'),'desktop');
new (require('node:vm').Script)(analyticsScript());
// Build each multi-megabyte page once for the startup assertions. The HTTP tests
// below still exercise the real storefront handlers independently.
const testHomeHtml=storefront(),testChairsHtml=storefront('chairs'),testSofasHtml=storefront('sofas'),testTablesHtml=storefront('tables');
for(const html of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml]){assert(html.includes('id="websiteShare"'));assert(/<div class="nav-actions"><button[^>]*id="websiteShare"[\s\S]*?<button[^>]*id="cartBtn"/.test(html));assert(!html.includes('aria-label="Share website">Share</button>'));assert(html.includes('navigator.share'));assert(html.includes('navigator.clipboard.writeText'))}
assert(testHomeHtml.includes('3D Models, CAD &amp; Set Design Assets'));
assert(testHomeHtml.includes('href="/landscape-design-assets"'));
assert(testChairsHtml.includes('href="/products/amish-shaker-chair"'));
assert(testSofasHtml.includes('href="/products/cognac-tufted-mid-century-sofa"'));
assert(seoRobots().includes('Sitemap: '+storeDomain+'/sitemap.xml'));
for(const p of publicListings){const page=seoProductPage(p,true);assert(page.includes('href="'+storeDomain+productPath(p)+'"'));assert(page.includes('"@type":"Product"'));assert(page.includes('"price":'+p.price));assert(seoSitemap().includes(storeDomain+productPath(p)));assert(storefront(shopCollection(p),p.id).includes('<link rel="canonical" href="'+storeDomain+productPath(p)+'">'));}
assert(!seoSitemap().includes('/products/marble'));
assert(seoCategoryPage(seoGroups[2]).includes('Antique Bronze Patio'));
assert(!seoCategoryPage(seoGroups[2]).includes('Black Quilted Executive Chair'));

assert(testHomeHtml.includes('class="dds-film"'));
for(const page of [testChairsHtml,testSofasHtml,testTablesHtml])assert(!page.includes('class="dds-film"'));
assert(testHomeHtml.includes('From first concept <em>to final drawing.</em>'));
assert(testHomeHtml.includes('aria-label="The complete design workflow"'));
assert(testHomeHtml.includes('One asset. Every stage of design.'));
assert(testChairsHtml.includes('class="collection-intro"'));
assert(testSofasHtml.includes('class="collection-intro"'));
assert(!testChairsHtml.includes('aria-label="The complete design workflow"'));
assert(!testSofasHtml.includes('aria-label="The complete design workflow"'));
// Test every published item instead of checking hardcoded detail calls.
for(const item of storefrontCatalog){
 const url=storeDomain+'/'+shopCollection(item)+'?product='+item.id;
 assert.equal(testHomeHtml.includes('"url":"'+url+'"'),!!item.active);
 if(item.active){
  const head=sharing.decorate('<title>List</title><meta name="description" content="">',item.id);
  assert(head.includes('<meta property="og:url" content="'+url+'">'));
  assert(head.includes('<link rel="canonical" href="'+url+'">'));
 }
}
assert.equal(testHomeHtml.split('data-share="${esc(p.id)}"').length-1,3);
assert(testHomeHtml.includes('if (shareLinks.has(incoming)) detail(incoming)'));
assert(testHomeHtml.includes('const outbound='));

for(const current of [storeDomain,previousStore]){
 const req={method:'GET',headers:{host:new URL(current).host,origin:current}};
 assert(sameStoreOrigin(req,storeDomain));
 assert(!sameStoreOrigin({...req,headers:{...req.headers,origin:'https://example.org'}},storeDomain));
 assert(!sameStoreOrigin({...req,headers:{...req.headers,host:'example.org'}},storeDomain));
 const cart=checkoutForm('test',itemsFor([BENTWOOD_LISTING.id]),current);
 assert.equal(cart.get('branding_settings[display_name]'),'Digital Design Supply');
 assert.equal(cart.get('success_url'),current+'/checkout/return?session_id={CHECKOUT_SESSION_ID}');
 assert.equal(cart.get('cancel_url'),current+'/');
 const visit=new URL(current+'/chairs?product=test');
 assert.equal(storefrontRedirect(req,visit,storeDomain),current===previousStore?storeDomain+'/chairs?product=test':undefined);
 assert.equal(storefrontRedirect(req,visit,previousStore),undefined);
 assert.equal(storefrontRedirect({...req,method:'POST'},visit,storeDomain),undefined);
 for(const route of ['/recover','/download','/checkout/return','/webhooks/stripe','/healthz']){
  assert.equal(storefrontRedirect(req,new URL(current+route),storeDomain),undefined);
 }
}
assert.equal(customerFilename({filename:'Moody Deep Teal Marbled Texture.png'}),'Digital_Design_Supply_Moody_Deep_Teal_Marbled_Texture.png');assert(previewSvg('data:image/png;base64,AAAA',BRANDED_PREVIEW.london).includes('DIGITAL DESIGN SUPPLY | HISTORIC LONDON STOREFRONTS'));const browser='a'.repeat(64),id='cs_live_mock123',items=itemsFor(['floral','metal-bundle']),amount=total(items),s={id,created:Math.floor(Date.now()/1000),livemode:true,mode:'payment',metadata:{store:'stagefold-production-v2',browser:hash(browser),items:items.map(p=>p.id).join(',')},status:'complete',payment_status:'paid',amount_total:amount,currency:'usd',payment_intent:{status:'succeeded',amount_received:amount,currency:'usd',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}},lines={has_more:false,data:items.map(p=>({price:{id:p.price},quantity:1,amount_total:p.amount}))};
const exp=Math.floor(Date.now()/1000)+3600,token=signRecovery(id,exp);assert.equal(recoveryId(token),id);assert.equal(recoveryId(token.slice(0,-1)+(token.endsWith('a')?'b':'a')),null);assert.equal(recoveryId(signRecovery(id,exp-7200)),null);const raw=Buffer.from('{"test":true}'),ts=Math.floor(Date.now()/1000),sig=crypto.createHmac('sha256','test-secret').update(ts+'.').update(raw).digest('hex');assert(webhookValid(raw,'t='+ts+',v1='+sig,'test-secret'));assert(!webhookValid(Buffer.from('changed'),'t='+ts+',v1='+sig,'test-secret'));assert.equal(Object.keys(PRODUCTS).length,44);assert.equal(uniqueFiles(Object.values(PRODUCTS)).length,51);assert.equal(PRODUCTS['floral-archive'].files.length,12);assert.equal(PRODUCTS['floral-archive'].amount,900);assert.equal(FLORAL_ARCHIVE_LISTING.price*100,900);assert(testHomeHtml.includes('The Floral Archive'));assert(!testHomeHtml.includes('id="heroArt"'));assert(!testHomeHtml.includes("$('heroArt')"));assert(testHomeHtml.includes('id="products"'));assert(testHomeHtml.includes('Click to enlarge preview'));assert(testHomeHtml.includes('sf-viewer'));assert(testHomeHtml.includes('${productSpecs(p)}'));assert(testHomeHtml.includes('class="file-specs"'));assert.equal(uniqueFiles(items).length,6);assert(paid(s,lines,browser));assert(!paid(s,lines,'b'.repeat(64)));assert(!paid({...s,payment_status:'unpaid'},lines,browser));assert(!paid({...s,livemode:false},lines,browser));assert(!paid({...s,amount_total:1},lines,browser));assert(!paid({...s,created:s.created-maxAge-1},lines,browser));assert(!paid({...s,payment_intent:{...s.payment_intent,latest_charge:{...s.payment_intent.latest_charge,refunded:true}}},lines,browser));assert(!paid(s,{...lines,data:[{...lines.data[0],price:{id:'wrong'}},lines.data[1]]},browser));
assert(validCart({ids:[CHAIR_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CHAIR_LISTING.id])),Math.round(CHAIR_LISTING.price*100));
assert(validCart({ids:[WINGBACK_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([WINGBACK_LISTING.id])),299);
assert(testHomeHtml.includes(WINGBACK_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([WINGBACK_LISTING.id])).get('line_items[0][price]'),PRODUCTS[WINGBACK_LISTING.id].price);
const chairs=[SPOOL201,PATIO_CHAIR,CARAMEL_LISTING,EXECUTIVE_LISTING,BENTWOOD_LISTING,CLUB_LISTING,CANE_LISTING,WINGBACK_LISTING,CHAIR_LISTING];
const sofas=[SPOOL202,FLOWS,SECTIONAL_LISTING,TUFTED_LISTING,SOFA_LISTING];
assert(testHomeHtml.includes(independentNotice));
assert.equal(localCards.size,30);
for(const listing of storefrontCatalog.filter(p=>p.active)){
 for(const file of PRODUCTS[listing.id].files){
  if(file.filename.endsWith('_DDS.zip')){
   assert(customerFilename(file).startsWith('Digital_Design_Supply_'));
   assert(!/stagefold|spool_20|carver_round|antinomia|lyncohome|corvus|sunmory|flows_3|gray_cloud/i.test(customerFilename(file)));
  }
 }
}
assert(productSpecs(SPOOL201).includes('For sourcing only.'));
const tables=[ANTINOMIA,LYNCOHOME,CORVUS,PATIO_TABLE,CARVER_NERO,CARVER_TEAK];
const bookcases=[HALF_MOON,SUNMORY];
const catalogFixture=[...chairs,...sofas,...tables,...bookcases,FLORAL_ARCHIVE_LISTING];
const groupsHome=groupShopItems(catalogFixture,catalogFixture,'');
assert.equal(groupsHome.count,5);
assert.deepEqual(groupsHome.groups,[{id:'chairs',items:chairs},{id:'sofas',items:sofas},{id:'tables',items:tables},{id:'bookcases',items:bookcases}]);
assert.deepEqual(groupsHome.products,[FLORAL_ARCHIVE_LISTING]);
for(const {id,items} of groupsHome.groups){
 assert.deepEqual(groupShopItems(catalogFixture,catalogFixture,id),{products:items,groups:[],count:items.length});
 assert.equal(groupShopItems([FLORAL_ARCHIVE_LISTING],catalogFixture,id).count,0);
 assert.equal(groupShopItems([items[0]],catalogFixture,'').count,1);
}
const sofaCard=require('node:vm').runInNewContext('('+sofaCollectionCard.toString()+')(sofas)',{sofas,esc:String,image:p=>p.image});
assert(sofaCard.includes('href="/sofas"'));assert(sofaCard.includes(sofas.length+' individual sofas'));assert(!sofaCard.includes('data-add'));
assert.equal((sofaCard.match(/data-sofa=/g)||[]).length,sofas.length);
for(const p of sofas)assert(sofaCard.includes('/preview/sofa-collection/'+p.id+'.svg?v=1'));
assert(!sofaCard.includes('loading="lazy"'));assert(!sofaCard.includes('sofa-front'));
const card=require('node:vm').runInNewContext('('+chairCollectionCard.toString()+')(chairs)',{chairs,esc:String,image:p=>p.image});
assert(card.includes('href="/chairs"'));assert(card.includes(chairs.length+' individual chairs'));assert(!card.includes('data-add'));assert.equal((card.match(/class="chairs-collection-tile" data-chair=/g)||[]).length,chairs.length);for(const p of chairs)assert(card.includes(p.image));const largerCard=require('node:vm').runInNewContext('('+chairCollectionCard.toString()+')(chairs)',{chairs:[...chairs,{...chairs[0],id:'new-chair',name:'New chair',image:'/preview/new-chair.jpg'}],esc:String,image:p=>p.image});assert.equal((largerCard.match(/class="chairs-collection-tile" data-chair=/g)||[]).length,chairs.length+1);assert(largerCard.includes('/preview/new-chair.jpg'));
assert(testHomeHtml.includes('const collectionPage="";'));
assert(!testHomeHtml.includes('<nav class="collection-nav"'));
assert.equal(productRoom({name:'Patio Dining Chair'}),'Outdoor');
assert.equal(productRoom({name:'Folding Chair'}),'Other');
assert.equal(productRoom({name:'Patio Chair',room:'Sunroom'}),'Sunroom');
for(const [page,name] of [[testChairsHtml,'Chairs'],[testSofasHtml,'Sofas'],[testTablesHtml,'Tables'],[storefront('bookcases'),'Bookcases']]){
 assert(page.includes('const collectionPage="'+name.toLowerCase()+'";'));
 assert(page.includes('<h1>'+name+'</h1>'));assert(page.includes('href="/#shop">← All collections'));
 const menu=page.match(/<nav class="collection-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 assert(menu,'Missing '+name+' room menu');
 const listed=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle'&&shopCollection(p)===name.toLowerCase());
 assert.deepEqual([...menu.matchAll(/data-open="([^"]+)"/g)].map(m=>m[1]).sort(),listed.map(p=>p.id).sort());
 for(const room of new Set(listed.map(p=>p.room))){
  const members=listed.filter(p=>p.room===room);
  const section=menu.split('</details>').find(block=>block.includes('<summary>'+safeHtml(room)+' '));
  assert(section?.includes('<span class="room-count">'+members.length+'</span>'));
  for(const p of members)assert(section.includes('data-open="'+safeHtml(p.id)+'" aria-haspopup="dialog">'+safeHtml(p.name)+'</button>'));
 }
}
// Exercise search against the public catalog without a browser or a network call.
{
 const element=()=>({value:'',parentElement:{before(){}},append(){},addEventListener(){},setAttribute(){},removeAttribute(){}});
 const entries=storefrontCatalog.filter(p=>p.active&&p.kind!=='bundle');
 const search=require('node:vm').runInNewContext('('+createProductSearch.toString()+')()',{
  document:{createElement:element},$:element,shopCollection,collectionPage:'',catalog:entries,groupShopItems
 });
 const ids=q=>Array.from(search(entries,q,false).products,p=>p.id);
 assert(search(entries,'',false).groups.length>0);
 assert.equal(search(entries,'',true).groups.length,0);
 assert.deepEqual(ids('chair bentwood'),[BENTWOOD_LISTING.id]);
 assert.deepEqual(ids('bentwod'),[BENTWOOD_LISTING.id]);
 assert.deepEqual(ids('couch'),ids('sofa'));
 assert.deepEqual(ids('desk chair'),ids('office chair'));
 assert.deepEqual(ids('loriece'),[EXECUTIVE_LISTING.id]);
 assert.deepEqual(ids('brown leather chair'),ids('leather chair brown'));
 for(const p of entries)assert.equal(ids(p.name)[0],p.id);
}
for(const page of [testHomeHtml,testChairsHtml,testSofasHtml,testTablesHtml]){assert(page.includes('const grouped=searchProducts(list,q,filtered)'));assert(page.includes('displayCount?collectionCards(grouped.groups)'));for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('node:vm').Script)(code);}
assert(validCart({ids:[BENTWOOD_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([BENTWOOD_LISTING.id])),299);
assert(testHomeHtml.includes(BENTWOOD_LISTING.name));
assert.equal(BRANDED_PREVIEW[BENTWOOD_LISTING.id].source,BENTWOOD_PREVIEW);
const bentwoodSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:BENTWOOD_LISTING,esc:s=>String(s)});
assert(bentwoodSpecs.includes(BENTWOOD_REAR_URL));
assert(bentwoodSpecs.includes(BENTWOOD_CAD_URL));
assert.equal(checkoutForm(browser,itemsFor([BENTWOOD_LISTING.id])).get('line_items[0][price]'),PRODUCTS[BENTWOOD_LISTING.id].price);
const bentwoodSession={...s,amount_total:299,metadata:{...s.metadata,items:BENTWOOD_LISTING.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(bentwoodSession,{has_more:false,data:[{price:{id:PRODUCTS[BENTWOOD_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert.equal(shopCollection(PATIO_CHAIR),'chairs');
assert(testHomeHtml.includes("p?.id==='"+FLOWS.id+"'?"+JSON.stringify(FLOWS.image)));assert.equal(shopCollection(SPOOL202),'sofas');assert.equal(productRoom(SPOOL202),'Outdoor');assert.equal(total(itemsFor([SPOOL202.id])),299);assert.equal(checkoutForm(browser,itemsFor([SPOOL202.id])).get('line_items[0][price]'),PRODUCTS[SPOOL202.id].price);assert(testHomeHtml.includes(SPOOL202.name));assert(!testHomeHtml.includes(PRODUCTS[SPOOL202.id].files[0].file));assert.equal(shopCollection(FLOWS),'sofas');assert.equal(productRoom(FLOWS),'Outdoor');assert.equal(total(itemsFor([FLOWS.id])),299);assert.equal(checkoutForm(browser,itemsFor([FLOWS.id])).get('line_items[0][price]'),PRODUCTS[FLOWS.id].price);assert.equal(PRODUCTS[FLOWS.id].files[0].size,36456294);assert(testHomeHtml.includes(FLOWS.name));assert(!testHomeHtml.includes(PRODUCTS[FLOWS.id].files[0].file));
assert.equal(productRoom(PATIO_CHAIR),'Outdoor');
assert.equal(productRoom(ANTINOMIA),'Dining');assert.equal(total(itemsFor([ANTINOMIA.id])),299);assert.equal(checkoutForm(browser,itemsFor([ANTINOMIA.id])).get('line_items[0][price]'),PRODUCTS[ANTINOMIA.id].price);assert(testHomeHtml.includes(ANTINOMIA.name));assert(!testHomeHtml.includes(PRODUCTS[ANTINOMIA.id].files[0].file));
assert.equal(productRoom(LYNCOHOME),'Living Room');assert.equal(shopCollection(LYNCOHOME),'tables');assert.equal(total(itemsFor([LYNCOHOME.id])),299);assert.equal(checkoutForm(browser,itemsFor([LYNCOHOME.id])).get('line_items[0][price]'),PRODUCTS[LYNCOHOME.id].price);assert(productSpecs(LYNCOHOME).includes('https://www.amazon.com/dp/B0FPQ864QH'));assert(testTablesHtml.includes(LYNCOHOME.name));
assert.equal(productRoom(CORVUS),'Outdoor');
assert.equal(total(itemsFor([CORVUS.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CORVUS.id])).get('line_items[0][price]'),PRODUCTS[CORVUS.id].price);
assert(testHomeHtml.includes(CORVUS.name));
assert.equal(PRODUCTS[CORVUS.id].files[0].size,85995345);
assert(seoSitemap().includes(storeDomain+'/tables</loc>'));assert.equal(shopCollection(PATIO_TABLE),'tables');
assert.equal(shopCollection(SPOOL_SET),'');assert.equal(total(itemsFor([SPOOL_SET.id])),499);assert(validCart({ids:[SPOOL_SET.id],requestId:crypto.randomUUID()}));assert.deepEqual(uniqueFiles(itemsFor([SPOOL_SET.id])),uniqueFiles(itemsFor(SPOOL_SET.members)));assert.equal(checkoutForm(browser,itemsFor([SPOOL_SET.id])).get('line_items[0][price]'),PRODUCTS[SPOOL_SET.id].price);assert(testHomeHtml.includes(SPOOL_SET.name));assert(testHomeHtml.includes('alt="Woven Outdoor Lounge Set"'));for(const f of PRODUCTS[SPOOL_SET.id].files)assert(!testHomeHtml.includes(f.file));
assert.equal(shopCollection(PATIO_LISTING),'');
const bookcaseCard=require('node:vm').runInNewContext('('+bookcaseCollectionCard.toString()+')(bookcases)',{bookcases,bookcaseCropIds:Object.keys(BOOKCASE_COLLECTION_CROPS),esc:String,image:p=>p.image});
assert(bookcaseCard.includes('href="/bookcases"')&&!bookcaseCard.includes('data-add'));
assert(seoSitemap().includes(storeDomain+'/bookcases</loc>'));
for(const p of bookcases)assert(bookcaseCard.includes('/preview/bookcase-collection/'+p.id+'.svg?v=1'));
const tableCard=require('node:vm').runInNewContext('('+tableCollectionCard.toString()+')(tables)',{tables,tableCropIds:Object.keys(TABLE_COLLECTION_CROPS),esc:String,image:p=>p.image});
assert(tableCard.includes('href="/tables"')&&!tableCard.includes('data-add'));
assert.equal((tableCard.match(/data-table=/g)||[]).length,tables.length);
for(const p of tables)assert(tableCard.includes('/preview/table-collection/'+p.id+'.svg?v=1'));

assert(testHomeHtml.includes(CARVER_NERO.name));
assert.equal(total(itemsFor([CARVER_NERO.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CARVER_NERO.id])).get('line_items[0][price]'),PRODUCTS[CARVER_NERO.id].price);
assert(testHomeHtml.includes(CARVER_TEAK.name));
assert.equal(total(itemsFor([CARVER_TEAK.id])),299);
assert.equal(checkoutForm(browser,itemsFor([CARVER_TEAK.id])).get('line_items[0][price]'),PRODUCTS[CARVER_TEAK.id].price);
assert.equal(total(itemsFor([PATIO_LISTING.id])),499);
assert.equal(total(itemsFor([PATIO_CHAIR.id,PATIO_TABLE.id])),598);
assert(testHomeHtml.includes(PATIO_CHAIR.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_CHAIR}),PATIO_CHAIR.image);
assert.equal(total(itemsFor([PATIO_CHAIR.id])),Math.round(PATIO_CHAIR.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_CHAIR.id])).get('line_items[0][price]'),PRODUCTS[PATIO_CHAIR.id].price);
assert(testHomeHtml.includes(PATIO_TABLE.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_TABLE}),PATIO_TABLE.image);
assert.equal(total(itemsFor([PATIO_TABLE.id])),Math.round(PATIO_TABLE.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_TABLE.id])).get('line_items[0][price]'),PRODUCTS[PATIO_TABLE.id].price);
assert(testHomeHtml.includes(PATIO_LISTING.name));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:PATIO_LISTING}),PATIO_LISTING.image);
assert.equal(total(itemsFor([PATIO_LISTING.id])),Math.round(PATIO_LISTING.price*100));
assert.equal(checkoutForm(browser,itemsFor([PATIO_LISTING.id])).get('line_items[0][price]'),PRODUCTS[PATIO_LISTING.id].price);
assert(testHomeHtml.includes('17 transparent'));
assert(validCart({ids:[SOFA_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([SOFA_LISTING.id])),299);
assert(!isChair(SOFA_LISTING));
assert(testHomeHtml.includes(SOFA_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([SOFA_LISTING.id])).get('line_items[0][price]'),PRODUCTS[SOFA_LISTING.id].price);
const sofaSession={...s,amount_total:299,metadata:{...s.metadata,items:SOFA_LISTING.id},payment_intent:{...s.payment_intent,amount_received:299}};
assert(paid(sofaSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[SECTIONAL_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([SECTIONAL_LISTING.id])),299);
assert.equal(Math.round(SECTIONAL_LISTING.price*100),PRODUCTS[SECTIONAL_LISTING.id].amount);
assert(isSofa(SECTIONAL_LISTING));
assert(!isChair(SECTIONAL_LISTING));
assert(testHomeHtml.includes(SECTIONAL_LISTING.name));
assert(!testHomeHtml.includes(PRODUCTS[SECTIONAL_LISTING.id].files[0].file));
const sectionalSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:SECTIONAL_LISTING,esc:s=>String(s)});
assert(sectionalSpecs.includes('/preview/stone-gray-cloud-sectional-views.jpg'));
assert(sectionalSpecs.includes('/preview/stone-gray-cloud-sectional-cad.jpg'));
assert.equal(checkoutForm(browser,itemsFor([SECTIONAL_LISTING.id])).get('line_items[0][price]'),PRODUCTS[SECTIONAL_LISTING.id].price);
const sectionalSession={...sofaSession,metadata:{...sofaSession.metadata,items:SECTIONAL_LISTING.id}};
assert(paid(sectionalSession,{has_more:false,data:[{price:{id:PRODUCTS[SECTIONAL_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(!paid(sectionalSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(sectionalSpecs.includes('href="https://www.wayfair.com/furniture/pdp/latitude-run-oversized-sectional-couchesl-shape-cloud-sofa-with-ottomandeep-seat-couch-for-living-room-apartment-w122887054.html?piid=303596149"'));
assert(testHomeHtml.includes("p?.id==='stone-gray-cloud-sectional-with-ottoman'?"+JSON.stringify(SECTIONAL_LISTING.image)));
assert(sectionalSpecs.includes('Nine transparent views'));
assert.notEqual(PRODUCTS[SECTIONAL_LISTING.id].price,PRODUCTS[TUFTED_LISTING.id].price);
assert(validCart({ids:[CARAMEL_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CARAMEL_LISTING.id])),299);
assert.equal(Math.round(CARAMEL_LISTING.price*100),PRODUCTS[CARAMEL_LISTING.id].amount);
assert.equal(shopCollection(CARAMEL_LISTING),'chairs');
assert(testChairsHtml.includes(CARAMEL_LISTING.name));
assert(!testChairsHtml.includes(PRODUCTS[CARAMEL_LISTING.id].files[0].file));
const caramelSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:CARAMEL_LISTING,esc:s=>String(s)});
for(const spec of ['SKP','BLEND','FBX','OBJ','MTL','DXF','PNG','STL','3MF','/preview/caramel-tufted-mid-century-armchair-views.jpg','/preview/caramel-tufted-mid-century-armchair-cad.jpg','https://www.wayfair.com/','w004506059.html?piid=1174366874%2C1325374794','View the reference chair on Wayfair'])assert(caramelSpecs.includes(spec));
assert.equal(checkoutForm(browser,itemsFor([CARAMEL_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CARAMEL_LISTING.id].price);
const caramelSession={...sofaSession,metadata:{...sofaSession.metadata,items:CARAMEL_LISTING.id}};
assert(!paid(caramelSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(paid(caramelSession,{has_more:false,data:[{price:{id:PRODUCTS[CARAMEL_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[EXECUTIVE_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([EXECUTIVE_LISTING.id])),299);
assert.equal(Math.round(EXECUTIVE_LISTING.price*100),PRODUCTS[EXECUTIVE_LISTING.id].amount);
assert.equal(shopCollection(EXECUTIVE_LISTING),'chairs');
assert(testChairsHtml.includes(EXECUTIVE_LISTING.name));
assert(!testChairsHtml.includes(PRODUCTS[EXECUTIVE_LISTING.id].files[0].file));
const executiveSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:EXECUTIVE_LISTING,esc:s=>String(s)});
for(const spec of ['SKP','BLEND','FBX','OBJ','MTL','DXF','PNG','STL','3MF','/preview/black-quilted-executive-chair-views.jpg','/preview/black-quilted-executive-chair-cad.jpg','https://www.wayfair.com/','w110110152.html?piid=268220829','View the reference chair on Wayfair'])assert(executiveSpecs.includes(spec));
assert.equal(checkoutForm(browser,itemsFor([EXECUTIVE_LISTING.id])).get('line_items[0][price]'),PRODUCTS[EXECUTIVE_LISTING.id].price);
const executiveSession={...sofaSession,metadata:{...sofaSession.metadata,items:EXECUTIVE_LISTING.id}};
assert(!paid(executiveSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(paid(executiveSession,{has_more:false,data:[{price:{id:PRODUCTS[EXECUTIVE_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[TUFTED_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([TUFTED_LISTING.id])),299);
assert.equal(Math.round(TUFTED_LISTING.price*100),PRODUCTS[TUFTED_LISTING.id].amount);
assert(!isChair(TUFTED_LISTING));
assert(testHomeHtml.includes(TUFTED_LISTING.name));
assert(!testHomeHtml.includes(PRODUCTS[TUFTED_LISTING.id].files[0].file));
const tuftedSpecs=require("node:vm").runInNewContext("("+productSpecs.toString()+")(listing)",{listing:TUFTED_LISTING,esc:s=>String(s)});
assert(tuftedSpecs.includes('/preview/cognac-tufted-sofa-views.jpg'));
assert(tuftedSpecs.includes('/preview/cognac-tufted-sofa-cad.jpg'));
assert.equal(checkoutForm(browser,itemsFor([TUFTED_LISTING.id])).get('line_items[0][price]'),PRODUCTS[TUFTED_LISTING.id].price);
const tuftedSession={...sofaSession,metadata:{...sofaSession.metadata,items:TUFTED_LISTING.id}};
assert(paid(tuftedSession,{has_more:false,data:[{price:{id:PRODUCTS[TUFTED_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(!paid(tuftedSession,{has_more:false,data:[{price:{id:PRODUCTS[SOFA_LISTING.id].price},quantity:1,amount_total:299}]},browser));
assert(validCart({ids:[CLUB_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CLUB_LISTING.id])),299);
assert(testHomeHtml.includes(CLUB_LISTING.name));
assert.equal(BRANDED_PREVIEW[CLUB_LISTING.id].source,CLUB_PREVIEW);
assert.equal(checkoutForm(browser,itemsFor([CLUB_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CLUB_LISTING.id].price);
assert(validCart({ids:[CANE_LISTING.id],requestId:crypto.randomUUID()}));
assert.equal(total(itemsFor([CANE_LISTING.id])),299);
assert(testHomeHtml.includes(CANE_LISTING.name));
assert.equal(checkoutForm(browser,itemsFor([CANE_LISTING.id])).get('line_items[0][price]'),PRODUCTS[CANE_LISTING.id].price);
const sample=PRODUCTS.sample;assert(paid({...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null},{has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]},browser));
assert(!validCart({ids:['invalid'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['frame'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['crest'],requestId:crypto.randomUUID()}));assert(itemsFor(['frame','crest']));assert(!validCart({ids:['floral','floral'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['floral'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['wallpaper-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['textures'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['marble'],requestId:crypto.randomUUID()}));assert(itemsFor(['marble']));assert(!validCart({ids:['deco-wallpaper','metal-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['deco-wallpaper'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['deco-bundle'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['lamps'],requestId:crypto.randomUUID()}));for(const retired of ['deco','georgian','ornament','victorian']){assert(!validCart({ids:[retired],requestId:crypto.randomUUID()}));assert(itemsFor([retired]));}assert(!validCart({ids:['victorian-bundle'],requestId:crypto.randomUUID()}));assert(itemsFor(['lamps','victorian-bundle']));assert(validCart({ids:['metal-bundle'],requestId:crypto.randomUUID()}));assert(itemsFor(['deco-wallpaper','deco-bundle']));
const browserListings=JSON.parse(testHomeHtml.split('const SEED=')[1].split('; const live=')[0]);
for(const id of ['london','victorian-bundle']){assert(!browserListings.some(p=>p.id===id));assert(!validCart({ids:[id],requestId:crypto.randomUUID()}));assert(itemsFor([id]));}
for(const id of ['marble','frame','crest','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','deco','georgian','ornament','victorian']){
 assert.equal(browserListings.find(item=>item.id===id)?.active,false);
}
for(const item of browserListings.filter(p=>p.active)){
 assert(validCart({ids:[item.id],requestId:crypto.randomUUID()}));
 assert.equal(Math.round(item.price*100),PRODUCTS[item.id].amount);
}
assert.equal(checkoutForm(browser,items).get('line_items[1][price]'),items[1].price);
const fake=async(m,p)=>p==='account'?{id:ACCOUNT,charges_enabled:true}:p.startsWith('prices/')?(()=>{const x=Object.values(PRODUCTS).find(x=>x.price===p.slice(7));return{id:x.price,active:true,livemode:true,type:'one_time',unit_amount:x.amount,currency:'usd'}})():p.includes('/line_items')?lines:s;
assert(await preflight(Object.values(PRODUCTS),fake,async()=>true));await assert.rejects(()=>preflight(items,async()=>({id:'wrong'}),async()=>true));assert(await verify(id,browser,fake));assert(!await verify(id,'b'.repeat(64),fake));
const server=makeServer({configured:()=>true,enabled:()=>false,stripe:fake,checkFiles:async()=>true,openFile:async f=>{assert([...Object.values(SOFA_ART),CHAIR_PREVIEW,FLORAL_ARCHIVE_PREVIEW,WINGBACK_PREVIEW,CANE_PREVIEW,CLUB_PREVIEW,BENTWOOD_PREVIEW,BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW,...Object.values(CENTRAL_PREVIEWS)].includes(f));return new Response(Buffer.alloc(f.size,f===CHAIR_PREVIEW?11:f===WINGBACK_PREVIEW?33:22)).body}});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port,headers={cookie:'sf_prod='+browser};assert.equal((await fetch(base+'/api/checkout',{method:'POST'})).status,503);assert.equal((await fetch(base+'/download?session_id='+id+'&file=0')).status,403);for(const [url,byte] of [[CANE_LISTING.image,22],[WINGBACK_LISTING.image,33],[CHAIR_LISTING.image,11],[FLORAL_ARCHIVE_LISTING.image,22],['/preview/amish-shaker-chair.jpg',11]]){
 const response=await fetch(base+url);
 assert.equal(response.status,200);
 assert.equal(new Uint8Array(await response.arrayBuffer())[0],byte);
}
for(const [url,f,type] of [...Object.entries(SOFA_ART).map(([u,f])=>[u,f,'image/jpeg']),[BENTWOOD_LISTING.image,BENTWOOD_PREVIEW,'image/jpeg'],[BENTWOOD_LEGACY_URL,BENTWOOD_PREVIEW,'image/jpeg'],[BENTWOOD_REAR_URL,BENTWOOD_REAR_PREVIEW,'image/jpeg'],[BENTWOOD_CAD_URL,BENTWOOD_CAD_PREVIEW,'image/png']]){
 const r=await fetch(base+url);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),type);const data=Buffer.from(await r.arrayBuffer());if(localCards.has(url)){assert.deepEqual(data,localCards.get(url).bytes);assert.equal(data.readUInt16BE(),0xffd8)}else assert.equal(data.byteLength,f.size);
}
if(origin===storeDomain){
 const analyticsPayload=JSON.stringify({synthetic:true,type:'page_view',page:'storefront',utm_source:'pinterest',utm_medium:'organic',utm_campaign:'bentwood-chair',referrer:'internal'});
 const analyticsResp=await new Promise((resolve,reject)=>{const req=http.request(base+'/api/analytics',{method:'POST',headers:{host:new URL(storeDomain).host,origin:storeDomain,'user-agent':'StudioSupply-Synthetic-Monitor/1.0',cookie:'sf_internal=1','content-type':'application/json','content-length':Buffer.byteLength(analyticsPayload)}},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,data:Buffer.concat(chunks).toString()}));});req.on('error',reject);req.end(analyticsPayload)});
 assert.equal(analyticsResp.status,200);assert.deepEqual(JSON.parse(analyticsResp.data),{version:2,traffic_source:'pinterest',utm_source:'pinterest',utm_medium:'organic',utm_campaign:'bentwood-chair',referrer:'internal'});
}
for(const name of ['Chairs','Sofas','Tables','Bookcases']){
 for(const suffix of ['','/']){
  const r=await fetch(base+'/'+name.toLowerCase()+suffix);assert.equal(r.status,200);
  const body=await r.text();assert(body.includes('<title>3D '+name.slice(0,-1)+' Models for SketchUp &amp; Blender | Digital Design Supply</title>'));
  assert(body.includes('<h1>'+name+'</h1>'));assert(body.includes('const collectionPage="'+name.toLowerCase()+'";'));
 }
}
const sitemapResponse=await fetch(base+'/sitemap.xml');assert.equal(sitemapResponse.status,200);assert((await sitemapResponse.text()).includes(storeDomain+'/products/antique-bronze-patio-chair'));
const robotsResponse=await fetch(base+'/robots.txt');assert.equal(robotsResponse.status,200);assert((await robotsResponse.text()).includes('Sitemap: '+storeDomain+'/sitemap.xml'));
for(const route of ['/products/antinomia-dining-table','/products/corvus-oval-dining-table','/3d-furniture','/set-design-assets','/landscape-design-assets','/cad-drafting-assets','/products/antique-bronze-patio-chair']){
 const r=await fetch(base+route);assert.equal(r.status,200);const html=await r.text();assert(html.includes('href="'+storeDomain+route+'"'));assert(html.includes('<h1>'));assert(html.includes('application/ld+json'));
}
assert(validCart({ids:[SPOOL201.id],requestId:crypto.randomUUID()}));
assert.equal(shopCollection(SPOOL201),'chairs');
assert.equal(productRoom(SPOOL201),'Outdoor');
assert.equal(total(itemsFor([SPOOL201.id])),299);
assert.equal(checkoutForm(browser,itemsFor([SPOOL201.id])).get('line_items[0][price]'),PRODUCTS[SPOOL201.id].price);
assert(testHomeHtml.includes(SPOOL201.name));
assert.equal(PRODUCTS[SPOOL201.id].files[0].size,40634736);
assert(!testHomeHtml.includes(PRODUCTS[SPOOL201.id].files[0].file));
assert.equal((await fetch(base+'/products/geometric-half-moon-bookcase-set')).status,200);assert(productSpecs(HALF_MOON).includes('https://www.amazon.com/dp/B0C9JBP1F3'));assert.equal(total(itemsFor([HALF_MOON.id])),299);assert.equal(checkoutForm(browser,itemsFor([HALF_MOON.id])).get('line_items[0][price]'),PRODUCTS[HALF_MOON.id].price);
assert.equal((await fetch(base+'/products/sunmory-tree-bookcase')).status,200);assert(productSpecs(SUNMORY).includes('https://www.amazon.com/dp/B0C88XTSMM'));assert.equal(total(itemsFor([SUNMORY.id])),299);
assert.equal((await fetch(base+'/products/spool-201-outdoor-lounge-chair')).status,200);
assert(productSpecs(SPOOL201).includes('https://casadesigngroup.com/products/spool-201-lounge-chair'));
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:SPOOL201}),SPOOL201.image);
assert.equal(require('node:vm').runInNewContext(testHomeHtml.match(/const image=p=>.*?(?=;const safeJSON)/)[0]+';image(item)',{item:SUNMORY}),SUNMORY.image);
assert.equal((await fetch(base+'/products/marble')).status,404);
assert.equal((await fetch(base+'/products/not-a-real-product')).status,404);
const homeResponse=await fetch(base+'/');assert.equal(homeResponse.status,200);const recoveryHtml=await homeResponse.text();assert(recoveryHtml.includes('const collectionPage="";'));assert(recoveryHtml.includes('_preview_retry'));
const firstPreview=await fetch(base+SOFA_LISTING.image);assert.equal(firstPreview.status,200);const firstBytes=Buffer.from(await firstPreview.arrayBuffer());const cacheEtag=firstPreview.headers.get('etag');
const secondPreview=await fetch(base+SOFA_LISTING.image+'?retry=1');assert.equal(secondPreview.headers.get('x-preview-cache'),'HIT');assert.deepEqual(Buffer.from(await secondPreview.arrayBuffer()),firstBytes);
assert.equal((await fetch(base+SOFA_LISTING.image,{headers:{'If-None-Match':cacheEtag}})).status,304);
for(const asset of ['dds-promo-wide','dds-promo-tall','dds-reel']){
 const url=base+'/promo/'+asset+'.mp4';
 const meta=await fetch(url,{method:'HEAD'});
 assert.equal(meta.status,200);
 assert.equal(meta.headers.get('content-type'),'video/mp4');
 const first=await fetch(url,{headers:{Range:'bytes=0-11'}});
 assert.equal(first.status,206);
 assert.equal(first.headers.get('content-range'),'bytes 0-11/'+meta.headers.get('content-length'));
 assert.equal(Buffer.from(await first.arrayBuffer()).toString('ascii',4,8),'ftyp');
 assert.equal((await fetch(url,{headers:{Range:'bytes=999999999-'}})).status,416);
}
assert.equal((await fetch(base+'/promo/production.cjs')).status,404);
const headPreview=await fetch(base+SOFA_LISTING.image,{method:'HEAD'});assert.equal(headPreview.status,200);assert.equal(headPreview.headers.get('content-length'),String(firstBytes.length));
for(const item of [CARAMEL_LISTING,CHAIR_LISTING,SOFA_LISTING,{id:'sample'},{id:'metal-bundle'}]){
 const url='/'+shopCollection(item)+'?product='+item.id;
 const page=await (await fetch(base+url+'&utm_source=facebook')).text();
 assert(page.includes('<meta property="og:url" content="'+storeDomain+url+'">'));
 const imagePath='/social/'+item.id+'.jpg';
 assert(page.includes('<meta property="og:image" content="'+storeDomain+imagePath+'">'));
 const social=await fetch(base+imagePath);
 assert.equal(social.status,200);assert.equal(social.headers.get('content-type'),'image/jpeg');
 assert.equal(Buffer.from(await social.arrayBuffer()).readUInt16BE(0),0xffd8);
}
assert(!(await (await fetch(base+'/?product=marble')).text()).includes('property="og:url"'));
assert.equal((await fetch(base+'/social/marble.jpg')).status,404);
const floral=await fetch(base+'/preview/branded/floral-archive.svg');
assert.equal(floral.status,200);
assert((await floral.text()).includes('data:image/jpeg;base64,FhYW'));
const touch=await fetch(base+'/apple-touch-icon.png');assert.equal(touch.status,200);assert.equal(touch.headers.get('content-type'),'image/png');
 const touchBytes=Buffer.from(await touch.arrayBuffer());assert.equal(touchBytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(touchBytes.readUInt32BE(16),180);assert.equal(touchBytes.readUInt32BE(20),180);
 const touchHead=await fetch(base+'/apple-touch-icon.png',{method:'HEAD'});assert.equal(touchHead.status,200);assert.equal(Number(touchHead.headers.get('content-length')),touchBytes.length);
 for(const name of brandAssets.keys()){
 const r=await fetch(base+name);assert.equal(r.status,200);assert(r.headers.get('content-type').startsWith('image/svg+xml'));assert((await r.text()).includes('<title>Digital Design Supply</title>'));
}
for(const page of [testChairsHtml,testSofasHtml,testHomeHtml,await (await fetch(base+'/feedback')).text(),await (await fetch(base+'/recover')).text()]){
 assert(page.includes('src="/dds-logo.svg"'));assert(page.includes('href="/dds-mark.svg"'));assert(page.includes('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">'));assert(!/Studio Supply|>SS<|STUDIO SUPPLY/.test(page));
}
for (const chair of chairs.filter(p=>Object.hasOwn(BRANDED_PREVIEW,p.id))){
 const r=await fetch(base+'/preview/branded/'+chair.id+'.svg');assert.equal(r.status,200);
 const image=await r.text();assert(image.includes('DIGITAL DESIGN SUPPLY'));assert(image.includes('data:image/jpeg;base64,'));
}
assert.equal((await fetch(base+'/preview/branded/other.svg')).status,404);
for(const p of bookcases){
 const response=await fetch(base+'/preview/bookcase-collection/'+p.id+'.svg?v=1');
 assert.equal(response.status,200);
 assert((await response.text()).includes('viewBox="'+BOOKCASE_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));
}
assert.equal((await fetch(base+'/preview/bookcase-collection/other.svg')).status,404);
for(const p of tables){
 const response=await fetch(base+'/preview/table-collection/'+p.id+'.svg?v=1');
 assert.equal(response.status,200);
 assert((await response.text()).includes('viewBox="'+TABLE_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));
}
assert.equal((await fetch(base+'/preview/table-collection/other.svg')).status,404);
for(const p of sofas){
 const response=await fetch(base+'/preview/sofa-collection/'+p.id+'.svg?v=1');assert.equal(response.status,200);assert(response.headers.get('content-type').startsWith('image/svg+xml'));
 const svg=await response.text();assert(svg.includes('viewBox="'+SOFA_COLLECTION_CROPS[p.id].crop.join(' ')+'"'));assert(svg.includes('xlink:href="data:image/jpeg;base64,'));
}
assert.equal((await fetch(base+'/preview/sofa-collection/other.svg')).status,404);
// All public preview requests share the per-server verified raw byte cache.
for(const id of ['gold','metal-bundle','marble']){const r=await fetch(base+'/preview/catalog/'+id+'.webp');assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.equal((await r.arrayBuffer()).byteLength,CENTRAL_PREVIEWS[id==='metal-bundle'?'gold':id].size)};assert.equal((await fetch(base+'/preview/catalog/other.webp')).status,404);assert.equal((await fetch(base+'/preview/branded/london.svg')).status,404);for(const preview of ['railings','sample']){const r=await fetch(base+'/preview/branded/'+preview+'.svg');assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/svg+xml; charset=utf-8');assert((await r.text()).includes('DIGITAL DESIGN SUPPLY'))}const ret=await fetch(base+'/checkout/return?session_id='+id,{headers});assert.equal(ret.status,200);const html=await ret.text();assert(html.includes('Digital_Design_Supply_Floral_Wallpaper_Part_2.zip'));assert(!html.includes('Stagefold_Floral_Wallpaper_Part_2.zip'));assert(html.includes('/recover#'));const recovered=await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_recovery='+token}});assert.equal(recovered.status,200);assert.equal((await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_recovery='+signRecovery('cs_live_other',exp)}})).status,403);assert.equal((await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_prod='+'b'.repeat(64)}})).status,403);assert.equal((await fetch(base+'/download?session_id='+id+'&file=999',{headers})).status,404)}finally{await new Promise(r=>server.close(r))}const sampleSession={...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null};const sampleLines={has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]};const fixture=Buffer.alloc(sample.files[0].size);fixture.writeUInt32LE(0x04034b50);let reads=0;const fixtureServer=makeServer({configured:()=>true,enabled:()=>false,stripe:async(m,p)=>p.includes('/line_items')?sampleLines:sampleSession,checkFiles:async()=>true,openFile:async(f)=>{assert.equal(f.file,sample.files[0].file);reads++;return new Response(fixture).body}});await new Promise(r=>fixtureServer.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+fixtureServer.address().port+'/download?session_id='+id+'&file=0';assert.equal((await fetch(url)).status,403);assert.equal(reads,0);const response=await fetch(url,{headers:{cookie:'sf_prod='+browser}});assert.equal(response.status,200);assert.equal(response.headers.get('content-disposition'),'attachment; filename="Digital_Design_Supply_Free_Sample.zip"');assert.equal(response.headers.get('content-length'),String(fixture.length));assert.deepEqual(Buffer.from(await response.arrayBuffer()),fixture);assert.equal(reads,1);const direct=await fetch('http://127.0.0.1:'+fixtureServer.address().port+'/free-sample?file=999&product=floral');assert.equal(direct.status,200);assert.equal(direct.headers.get('content-disposition'),'attachment; filename="Digital_Design_Supply_Free_Sample.zip"');assert.deepEqual(Buffer.from(await direct.arrayBuffer()),fixture);assert.equal(reads,2)}finally{await new Promise(r=>fixtureServer.close(r))}const wb=PRODUCTS[WINGBACK_LISTING.id], wbSession={...s,amount_total:wb.amount,metadata:{...s.metadata,items:wb.id},payment_intent:{...s.payment_intent,amount_received:wb.amount}},wbLines={has_more:false,data:[{price:{id:wb.price},quantity:1,amount_total:wb.amount}]};const wbFixture=Buffer.alloc(wb.files[0].size);wbFixture.writeUInt32LE(0x04034b50);let wbReads=0;const wbServer=makeServer({configured:()=>true,enabled:()=>false,stripe:async(m,p)=>p.includes('/line_items')?wbLines:wbSession,checkFiles:async()=>true,openFile:async f=>{assert.equal(f.file,wb.files[0].file);wbReads++;return new Response(wbFixture).body}});await new Promise(r=>wbServer.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+wbServer.address().port+'/download?session_id='+id+'&file=0';assert.equal((await fetch(url)).status,403);assert.equal(wbReads,0);const response=await fetch(url,{headers:{cookie:'sf_prod='+browser}});assert.equal(response.status,200);assert.equal(response.headers.get('content-length'),String(wbFixture.length));assert.deepEqual(Buffer.from(await response.arrayBuffer()),wbFixture);assert.equal(wbReads,1)}finally{await new Promise(r=>wbServer.close(r))}console.log('Wingback mocked paid download and anonymous denial verified');const originalFetch=globalThis.fetch;try{let attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:attempts===1?503:200})};assert.equal((await upstream('test','https://example.invalid',{})).status,200);assert.equal(attempts,2);attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:403})};assert.equal((await upstream('test','https://example.invalid',{})).status,403);assert.equal(attempts,1)}finally{globalThis.fetch=originalFetch}console.log('Transient upstream retry and authorization denial tests passed');console.log('Mock authorized download byte-for-byte verified; unauthorized request denied before storage access');console.log('Production checkout mocked security tests passed: '+Object.keys(PRODUCTS).length+' prices, '+uniqueFiles(Object.values(PRODUCTS)).length+' files, bundles, free order, paid/unpaid, wrong browser, expired order and invalid file index (no real payments or downloads).')}
// Verify the published formats against the ZIP directory without extracting customer files.
async function auditChair(token,listing=CHAIR_LISTING,preview=CHAIR_PREVIEW){
 const f=PRODUCTS[listing.id].files[0];
 await checkFile(preview,token);
 const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file}),Range:'bytes=-65536'},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('Chair ZIP unavailable');
 const bytes=Buffer.from(await r.arrayBuffer());
 const end=bytes.lastIndexOf(Buffer.from('504b0506','hex'));
 if(end<0)throw Error('Missing ZIP directory');
 let offset=end-bytes.readUInt32LE(end+12);
 const formats=new Set();
 for(let i=0;i<bytes.readUInt16LE(end+10);i++){
  if(bytes.readUInt32LE(offset)!==0x02014b50)throw Error('Invalid ZIP entry');
  const n=bytes.readUInt16LE(offset+28);
  const ext=path.extname(bytes.toString('utf8',offset+46,offset+46+n)).toLowerCase();
  if(ext)formats.add(ext);
  offset+=46+n+bytes.readUInt16LE(offset+30)+bytes.readUInt16LE(offset+32);
 }
 console.log(listing.name+' ZIP formats verified',Array.from(formats).filter(x=>/^[.][a-z0-9]{1,8}$/.test(x)).sort().join(','));
}
async function auditDelivery(){try{const items=Object.values(PRODUCTS).filter(p=>!['london','floral','wallpaper-bundle','textures','deco-wallpaper','deco-bundle','lamps','victorian-bundle','deco','georgian','ornament','victorian'].includes(p.id));await preflight(items);console.log('Stagefold catalog startup audit: '+items.length+' live prices and '+uniqueFiles(items).length+' private file metadata records verified (retired collections and affected bundles excluded)');
const token=await dropboxToken();await Promise.all(Object.values(CENTRAL_PREVIEWS).map(f=>checkFile(f,token)));console.log('Centralized catalog preview metadata verified: '+Object.keys(CENTRAL_PREVIEWS).length+' images');auditChair(token).catch(()=>console.error('Chair ZIP directory or preview check failed'));auditChair(token,BENTWOOD_LISTING,BENTWOOD_PREVIEW).catch(()=>console.error('Bentwood chair ZIP directory or preview check failed'));await Promise.all([BENTWOOD_REAR_PREVIEW,BENTWOOD_CAD_PREVIEW].map(f=>checkFile(f,token)));console.log('Bentwood chair secondary preview metadata verified');
await Promise.all([auditChair(token,SOFA_LISTING,SOFA_PREVIEW),checkFile(SOFA_CAD_PREVIEW,token),checkFile(SOFA_VIEWS_PREVIEW,token)]);
console.log('Cognac sofa previews and download verified');
await Promise.all([auditChair(token,SECTIONAL_LISTING,SECTIONAL_REFERENCE),checkFile(SECTIONAL_CAD,token),checkFile(SECTIONAL_VIEWS,token)]);
console.log('Stone gray sectional previews and download verified');
await Promise.all([auditChair(token,TUFTED_LISTING,TUFTED_REFERENCE),checkFile(TUFTED_CAD,token),checkFile(TUFTED_VIEWS,token)]);
console.log('Cognac tufted sofa previews and download verified');
await Promise.all([auditChair(token,EXECUTIVE_LISTING,EXECUTIVE_REFERENCE),checkFile(EXECUTIVE_CAD,token),checkFile(EXECUTIVE_VIEWS,token)]);
console.log('Black quilted executive chair previews and download verified');
await Promise.all([auditChair(token,CARAMEL_LISTING,CARAMEL_REFERENCE),checkFile(CARAMEL_CAD,token),checkFile(CARAMEL_VIEWS,token)]);
console.log('Caramel tufted armchair previews and download verified');
auditChair(token,CLUB_LISTING,CLUB_PREVIEW).catch(()=>console.error('Club chair ZIP directory or preview check failed'));auditChair(token,CANE_LISTING,CANE_PREVIEW).catch(()=>console.error('Cane chair ZIP directory or preview check failed'));auditChair(token,WINGBACK_LISTING,WINGBACK_PREVIEW).catch(()=>console.error('Wingback ZIP directory or preview check failed'));for(const f of uniqueFiles(items)){const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file}),Range:'bytes=0-7'},signal:AbortSignal.timeout(15000)});if(!r.ok||!r.body)throw Error('Dropbox content read failed HTTP '+r.status);try{const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.name!==f.filename||meta.size!==f.size)throw Error('File identity mismatch');const reader=r.body.getReader();try{let bytes=Buffer.alloc(0);while(bytes.length<8){const part=await reader.read();if(part.done)break;bytes=Buffer.concat([bytes,Buffer.from(part.value).subarray(0,8-bytes.length)])}if(f.filename.endsWith('.zip')?(bytes.length<4||bytes.readUInt32LE(0)!==0x04034b50):!bytes.equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('File signature mismatch');}finally{await reader.cancel()}}finally{if(!r.body.locked)await r.body.cancel()}}
console.log('Stagefold catalog startup audit: '+uniqueFiles(items).length+' private file content signatures verified (first eight bytes only)');
const base='http://127.0.0.1:'+(Number(process.env.PORT)||10000);const health=await (await fetch(base+'/healthz')).json();const denial=await fetch(base+'/download?session_id=cs_live_invalid&file=0');console.log('Stagefold running server audit: production checkout enabled='+String(health.checkoutEnabled===true)+'; anonymous download HTTP '+denial.status);
}catch(e){console.error('Stagefold full catalog startup audit failed: '+(/^(Dropbox (token exchange|metadata|content read) failed HTTP [0-9]{3}|Delivery file mismatch|File identity mismatch|File signature mismatch|Stripe configuration mismatch|Stripe request failed: [0-9]{3})$/.test(e.message)?e.message:'network or response error'))}}
if(require.main===module){if(process.argv.includes('--self-test'))selfTest().catch(e=>{console.error(e);process.exitCode=1});else{const server=makeServer().listen(Number(process.env.PORT)||10000,'0.0.0.0');auditDelivery().finally(()=>server.warmPublicPreviews().catch(()=>console.warn('Public preview cache warmup failed')));loadAnalyticsGeo();const geoTimer=setInterval(loadAnalyticsGeo,3600000);geoTimer.unref()}}


