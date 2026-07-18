export function parseDuration(
 duration:string
):number{

 const regex=/^(\d+)(ms|s|m|h)$/;

 const match =
 duration.match(regex);


 if(!match){
  throw new Error(
   "invalid duration"
  );
 }


 const amount =
 Number(match[1]);

 const unit =
 match[2];


 switch(unit){

 case "ms":
  return amount;

 case "s":
  return amount*1000;

 case "m":
  return amount*60*1000;

 case "h":
  return amount*60*60*1000;

 }

 throw new Error("invalid");

}
