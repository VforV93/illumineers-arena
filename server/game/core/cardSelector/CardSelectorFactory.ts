import type { ISingleCardSelectorProperties } from './SingleCardSelector';
import { SingleCardSelector } from './SingleCardSelector';
import type { IUpToVariableXCardSelectorProperties } from './UpToVariableXCardSelector';
import { UpToVariableXCardSelector } from './UpToVariableXCardSelector';
import { TargetMode } from '../Constants';

import type { AbilityContext } from '../ability/AbilityContext';
import type { BaseCardSelector } from './BaseCardSelector';
import * as Contract from '../utils/Contract';
import type { ICardTargetResolver } from '../../TargetInterfaces';
import type { IBetweenVariableXYCardSelectorProperties } from './BetweenVariableXYCardSelector';
import { BetweenVariableXYCardSelector } from './BetweenVariableXYCardSelector';
import type { IExactlyXCardSelectorProperties } from './ExactlyXCardSelector';
import { ExactlyXCardSelector } from './ExactlyXCardSelector';

export function create<TContext extends AbilityContext>(
    properties: IBetweenVariableXYCardSelectorProperties<TContext> |
      IExactlyXCardSelectorProperties<TContext> |
      ISingleCardSelectorProperties<TContext> |
      IUpToVariableXCardSelectorProperties<TContext> |
      ICardTargetResolver<TContext>
): BaseCardSelector<TContext> {
    if (!properties.mode) {
        properties.mode = TargetMode.Single;
    }

    switch (properties.mode) {
        case TargetMode.AutoSingle:
            return new SingleCardSelector(properties);
        case TargetMode.BetweenVariable:
            return new BetweenVariableXYCardSelector(properties);
        case TargetMode.Exactly:
            return new ExactlyXCardSelector({ ...properties, mode: TargetMode.Exactly });
        case TargetMode.Single:
            return new SingleCardSelector({ ...properties, mode: TargetMode.Single });
        case TargetMode.UpToVariable:
            return new UpToVariableXCardSelector({ ...properties, mode: TargetMode.UpToVariable });
        default:
            Contract.fail(`Unsupported card selector mode: ${(properties as any).mode}`);
    }
}
