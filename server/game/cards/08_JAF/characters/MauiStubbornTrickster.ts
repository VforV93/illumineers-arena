import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageCounterType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M NOT FINISHED YET When this character is banished, choose one: • Put 2 damage counters on all opposing characters. • Banish all opposing items. • Banish all opposing locations.
export default class MauiStubbornTrickster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '110_JAF',
            internalName: 'maui_stubborn trickster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[I\'M NOT FINISHED YET] When this character is banished, choose one:<ul><li>Put 2 damage counters on all opposing characters.</li><li>Banish all opposing items.</li><li>Banish all opposing locations.</li></ul>',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Put 2 damage counters on all opposing characters']: AbilityHelper.immediateEffects.damageCounter((context) => ({
                        amount: 2,
                        target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }),
                        type: DamageCounterType.Add,
                    })),
                    ['Banish all opposing items']: AbilityHelper.immediateEffects.defeat((context) => ({
                        target: context.player.opponent.getPlayItems(),
                    })),
                    ['Banish all opposing locations']: AbilityHelper.immediateEffects.defeat((context) => ({
                        target: context.player.opponent.getPlayLocations(),
                    })),
                }),
            }),
        });
    }
}
