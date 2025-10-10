import { Module } from '@nestjs/common';
import { IpAddressService } from './application/ip-address.service';

@Module({
  imports: [],
  providers: [IpAddressService],
  exports: [IpAddressService],
})
export class UtilsModule {}
