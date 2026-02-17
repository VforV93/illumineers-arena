import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Moana.) GATHERING FORCES When you play this character, you may move any number of your characters to the same location for free. Gain 1 lore for each character you moved.

export default class MoanaKakamoraLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_AZS',
            internalName: 'moana_kakamora leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GATHERING FORCES] When you play this character, you may move any number of your characters to the same location for free. If you do, gain 1 lore for each character you moved.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Unlimited,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Choose a location to move the chosen characters to.',
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    cardCondition: (card, context) => card.isLocation() && context.source.owner.getPlayLocations().includes(card),
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.moveToLocation({
                            ignoreMoveCost: true,
                            charactersToMove: ifYouDoContext.target
                        }),
                        AbilityHelper.immediateEffects.gainLore((context) => ({
                            loreAmount: ifYouDoContext.target.length,
                            type: GainLoreType.Other,
                            target: context.source?.owner ?? context.player
                        }))
                    ])
                },
            })
        });
    }
}
