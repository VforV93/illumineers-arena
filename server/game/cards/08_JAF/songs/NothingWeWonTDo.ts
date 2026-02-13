import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, AbilityType, DamageModificationType } from '../../../core/Constants';
import { DamageSourceType } from '../../../IDamageOrDefeatSource';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class NothingWeWonTDo extends SongCard {
    protected override getImplementationId() {
        return {
            id: '147_JAF',
            internalName: 'nothing we won\'t do',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Ready all your characters. For the rest of this turn, they take no damage from challenges and can\'t quest.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const characters = context.player.getPlayCharacters();
                return [
                    AbilityHelper.immediateEffects.ready(() => ({ target: characters })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect(() => ({
                        target: characters,
                        effect: [
                            AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                            AbilityHelper.ongoingEffects.gainDamageModificationAbility({
                                title: 'Take no damage from challenges this turn',
                                type: AbilityType.DamageModification,
                                modificationType: DamageModificationType.PreventAll,
                                damageOfType: DamageSourceType.Attack,
                            }),
                        ]
                    }))
                ];
            })
        });
    }
}
