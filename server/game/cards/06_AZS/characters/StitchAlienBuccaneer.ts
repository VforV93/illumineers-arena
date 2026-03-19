import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, StandardTriggeredAbilityType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StitchAlienBuccaneer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '72_AZS',
            internalName: 'stitch_alien buccaneer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[READY FOR ACTION] When you play this character, if you used Shift to play him, you may put an action card from your discard on the top of your deck.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Action,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
            },
        });
    }
}
