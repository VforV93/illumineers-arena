import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SURPRISE MANEUVER When this character is banished, you may banish chosen character.
// flavor_text: The storm came out of nowhere, forcing Eric to turn back before he reached the mysterious structure at the edge of Lorcana.

export default class PrinceEricExpertHelmsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_INK',
            internalName: 'prince eric_expert helmsman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[SURPRISE MANEUVER] When this character is banished, you may banish chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
