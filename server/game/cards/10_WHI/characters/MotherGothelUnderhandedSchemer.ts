import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

export default class MotherGothelUnderhandedSchemer extends CharacterCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '110_WHI',
            internalName: 'mother gothel_underhanded schemer',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SOMEBODY\'S GOT TO USE IT] If a character was banished this turn, this character gets +2<STRENGTH>.',
            matchTarget: (card, context) => card === context.source && this.charactersDefeatedThisPhaseWatcher.getCurrentValue().length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
