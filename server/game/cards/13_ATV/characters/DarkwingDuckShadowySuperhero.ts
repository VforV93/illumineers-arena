import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Preemptive Strike\ When you play this character, you may deal 1 damage to chosen character.
// flavor_text: “No one messes with Darkwing Duck and gets away with it!”

export default class DarkwingDuckShadowySuperhero extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '187_ATV',
            internalName: 'darkwing duck_shadowy superhero',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Preemptive Strike] When you play this character, you may deal 1 damage to chosen character.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
