import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { moveToLocation } from '../../../gameSystems/GameSystemLibrary';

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
            title: '[GATHERING FORCES] When you play this character, you may move this character to one of your locations for free. If you do, gain 1 lore.',
            optional: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Location,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Location,
                cardCondition: (card, context) => card.isLocation() && context.source.owner.getPlayLocations().includes(card),
                immediateEffect: AbilityHelper.immediateEffects.sequential(() => [
                    moveToLocation({ ignoreMoveCost: true }),
                    AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
                ])
            }
        });
    }
}
