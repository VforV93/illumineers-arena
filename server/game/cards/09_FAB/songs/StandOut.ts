import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class StandOut extends SongCard {
    protected override getImplementationId () {
        return {
            id: '94_FAB',
            internalName: 'stand out',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gets +3 <STRENGTH> and gains Evasive until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    // target: context.target,
                    targetPlayer: context.player,
                    effect: [
                        AbilityHelper.ongoingEffects.modifyStats({
                            strength: 3,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                    ]
                }))
            }
        });
    }
}
