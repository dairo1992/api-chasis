import { Injectable } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class IpAddressService {
  getIpAddress(request?: Request): string {
    if (!request) {
      return '0.0.0.0';
    }

    // Obtener IP del request considerando proxies
    const forwarded = request.headers['x-forwarded-for'];
    if (forwarded) {
      const ips = (forwarded as string).split(',').map(ip => ip.trim());
      return ips[0];
    }

    const realIp = request.headers['x-real-ip'];
    if (realIp) {
      return realIp as string;
    }

    return request.ip || request.socket.remoteAddress || '0.0.0.0';
  }
}
